import { Component, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NgIf } from '@angular/common';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { ClassicButtonComponent } from '../../../../shared/components/buttons/classic-button/classic-button.component';
import { GobackButtonComponent } from '../../../../shared/components/buttons/goback-button/goback-button.component';
import { TranslatePipe } from '@ngx-translate/core';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../../../shared/services/authentication.service';
import { DriverService } from '../../../driver/services/driver.service';
import { MechanicService } from '../../../mechanic/services/mechanic.service';

@Component({
  selector: 'app-login',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  imports: [
    GobackButtonComponent,
    RouterLink,
    ClassicButtonComponent,
    TranslatePipe,
    ReactiveFormsModule,
    MatProgressSpinner,
    NgIf
  ]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private userService: UserService,
    private authService: AuthService,
    private driverService: DriverService,
    private mechanicService: MechanicService,
    private _snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  login(): void {
    if (this.form.invalid) return;

    const { email, password } = this.form.value;
    this.loading = true;

    // Primero obtenemos todos los usuarios para encontrar el username
    this.userService.getAll().subscribe({
      next: (users) => {
        const foundUser = users.find(u => u.email === email);
        if (!foundUser) {
          this.showError('Correo no registrado');
          return;
        }

        const username = foundUser.username;

        this.userService.login({ username, password }).subscribe({
          next: (loginResponse) => {
            this.authService.saveToken(loginResponse.token);

            const user = {
              id: foundUser.id, // ✅ ahora sí es el userId correcto
              username: loginResponse.username
            };
            this.authService.saveUser(user);

            console.log('✅ Token guardado:', this.authService.getToken());
            console.log('👤 Usuario guardado:', user);

            // Verificar si es driver o mechanic
            this.driverService.getByUserId(user.id).subscribe({
              next: (driver) => {
                if (driver) {
                  localStorage.setItem('role', 'driver');
                  localStorage.setItem('driverId', driver.id.toString());
                  this.router.navigate(['/driver-page']);
                } else {
                  this.mechanicService.getByUserId(user.id).subscribe({
                    next: (mechanic) => {
                      if (mechanic) {
                        localStorage.setItem('role', 'mechanic');
                        localStorage.setItem('mechanicId', mechanic.id.toString());
                        this.router.navigate(['/mechanic-page']);
                      } else {
                        this.showError('No se encontró un rol asignado para este usuario');
                      }
                    },
                    error: () => this.showError('Error al verificar rol (mechanic)')
                  });
                }
              },
              error: () => this.showError('Error al verificar rol (driver)')
            });


          },
          error: () => this.showError('Credenciales incorrectas')
        });
      },
      error: () => this.showError('Error al obtener usuarios')
    });
  }

  private showError(message: string): void {
    this._snackBar.open(message, '', { duration: 3000 });
    this.loading = false;
  }
}
