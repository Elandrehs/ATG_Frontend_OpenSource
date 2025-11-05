import { Component, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NgIf } from '@angular/common';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { ClassicButtonComponent } from '../../../../shared/components/buttons/classic-button/classic-button.component';
import { GobackButtonComponent } from '../../../../shared/components/buttons/goback-button/goback-button.component';
import { TranslatePipe } from '@ngx-translate/core';
import { UserService } from '../../services/user.service';
import {DriverService} from '../../../driver/services/driver.service';
import {MechanicService} from '../../../mechanic/services/mechanic.service';
import {Driver} from '../../../driver/models/driver.entity';
import {Mechanic} from '../../../mechanic/models/mechanic.entity';
import {AuthService} from '../../../../shared/services/authentication.service';

@Component({
  selector: 'app-register',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  imports: [
    GobackButtonComponent,
    RouterLink,
    ClassicButtonComponent,
    TranslatePipe,
    ReactiveFormsModule,
    MatProgressSpinner,
    NgIf
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  selectedRole: 'driver' | 'mechanic' = 'driver';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private userService: UserService,
    private driverService: DriverService,
    private mechanicService: MechanicService,
    private authService: AuthService,
    private _snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      phoneNumber: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
      termsAccepted: [false, Validators.requiredTrue],
    }, { validators: this.passwordsMatchValidator });
  }

  selectRole(role: 'driver' | 'mechanic') {
    this.selectedRole = role;
  }

  register() {
    if (this.form.invalid) return;

    const { username, phoneNumber, email, password } = this.form.value;
    this.loading = true;

    this.userService.register({ username, phoneNumber, email, password }).subscribe({
      next: () => {
        console.log('✅ Usuario registrado con éxito');

        // 🔐 Login inmediatamente después del registro
        this.userService.login({ username, password }).subscribe({
          next: (loginResponse) => {
            this.authService.saveToken(loginResponse.token);

            const user = {
              id: loginResponse.id,
              username: loginResponse.username,
            };
            this.authService.saveUser(user);
            console.log('👤 Usuario guardado:', user);

            const userId = loginResponse.id;
            if (!userId) {
              this.loading = false;
              this._snackBar.open('No se obtuvo el ID del usuario al hacer login', '', { duration: 3000 });
              return;
            }

            console.log('✅ Token guardado:', this.authService.getToken());
            console.log('👤 Usuario guardado:', this.authService.getUser());



            if (this.selectedRole === 'driver') {
              const driver = new Driver({ userId });
              this.driverService.create(driver).subscribe({
                next: () => this.onSuccess(),
                error: () => this.onError('driver')
              });
            } else {
              const mechanic = new Mechanic({ userId });
              this.mechanicService.create(mechanic).subscribe({
                next: () => this.onSuccess(),
                error: () => this.onError('mechanic')
              });
            }


          },
          error: () => {
            this.loading = false;
            this._snackBar.open('Error al hacer login después del registro', '', { duration: 3000 });
          }
        });
      },
      error: () => {
        this.loading = false;
        this._snackBar.open('Error al registrar usuario', '', { duration: 3000 });
      }
    });
  }


  private onSuccess() {
    this._snackBar.open('Registro completo', '', {
      duration: 2000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
    this.router.navigateByUrl('/authentication/login');
  }

  private onError(role: string) {
    this.loading = false;
    this._snackBar.open(`Error al registrar como ${role}`, '', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }


  private passwordsMatchValidator(group: AbstractControl): { [key: string]: boolean } | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { mismatch: true };
  }
}
