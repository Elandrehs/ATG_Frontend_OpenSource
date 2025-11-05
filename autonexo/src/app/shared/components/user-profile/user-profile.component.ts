import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SafeUrl } from '@angular/platform-browser';
import {Driver} from '../../../features/driver/models/driver.entity';
import {Mechanic} from '../../../features/mechanic/models/mechanic.entity';
import {Vehicle} from '../../../features/vehicles/models/vehicle.entity';
import {DriverService} from '../../../features/driver/services/driver.service';
import {MechanicService} from '../../../features/mechanic/services/mechanic.service';
import {VehicleService} from '../../../features/vehicles/services/vehicle.service';
import {UserService} from '../../../features/authentication/services/user.service';
import {User} from '../../../features/authentication/models/user.entity';
import {ClassicButtonComponent} from '../buttons/classic-button/classic-button.component';


@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, ClassicButtonComponent],
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css']
})
export class UserProfileComponent implements OnInit {
  role: 'driver' | 'mechanic' = 'driver';
  editing = false;
  vehicles: Vehicle[] = [];
  profileImage: SafeUrl | string = '';
  brandStats: { brand: string, count: number }[] = [];
  userDetails!: User;
  user!: Driver | Mechanic;

  constructor(
    private driverService: DriverService,
    private mechanicService: MechanicService,
    private vehicleService: VehicleService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    const role = localStorage.getItem('role') as 'driver' | 'mechanic';
    const entityId = role === 'driver'
      ? localStorage.getItem('driverId')
      : localStorage.getItem('mechanicId');
    const userData = localStorage.getItem('user');

    if (!role || !entityId || !userData) return;

    this.role = role;
    const id = +entityId;
    const userId = JSON.parse(userData).id;

    const getUser$ = role === 'driver'
      ? this.driverService.getById(id)
      : this.mechanicService.getById(id);

    getUser$.subscribe(user => {
      this.user = user;

      this.userService.getById(user.userId).subscribe(userDetails => {
        this.userDetails = userDetails;
      });

      const getVehicles$ = role === 'driver'
        ? this.vehicleService.getByDriverId(id)
        : this.vehicleService.getByMechanicId(id);

      getVehicles$.subscribe(vehicles => {
        this.vehicles = vehicles;
        this.countBrands();
      });
    });
  }


  saveChanges(): void {
    const updateProfile$ = this.role === 'driver'
      ? this.driverService.update(this.user.id, this.user as Driver)
      : this.mechanicService.update(this.user.id, this.user as Mechanic);

    const updateUser$ = this.userService.update(this.user.userId, this.userDetails);

    updateProfile$.subscribe(() => {
      updateUser$.subscribe(() => {
        this.editing = false;
      });
    });
  }

  onFileSelected(event: any): void {
    const file: File = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.profileImage = e.target.result.toString();
      };
      reader.readAsDataURL(file);
    }
  }

  private countBrands(): void {
    const counts: { [brand: string]: number } = {};
    this.vehicles.forEach(vehicle => {
      const brand = vehicle.make;
      counts[brand] = (counts[brand] || 0) + 1;
    });

    this.brandStats = Object.entries(counts).map(([brand, count]) => ({
      brand,
      count
    }));
  }
}
