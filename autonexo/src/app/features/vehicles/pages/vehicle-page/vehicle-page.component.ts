import { Component, OnInit } from '@angular/core';
import { VehicleService } from '../../services/vehicle.service';
import { Vehicle } from '../../models/vehicle.entity';
import { VehicleListComponent } from '../../components/vehicle-list/vehicle-list.component';
import { AddButtonComponent } from '../../../../shared/components/buttons/add-button/add-button.component';
import { VehicleFormModalComponent } from '../../components/vehicle-form-modal/vehicle-form-modal.component';
import { NgIf } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import {forkJoin, map, of, switchMap} from 'rxjs';
import {MechanicService} from '../../../mechanic/services/mechanic.service';
import {DriverService} from '../../../driver/services/driver.service';
import {UserService} from '../../../authentication/services/user.service';

@Component({
  selector: 'app-vehicle-page',
  standalone: true,
  imports: [
    VehicleListComponent,
    AddButtonComponent,
    VehicleFormModalComponent,
    NgIf
  ],
  templateUrl: './vehicle-page.component.html',
  styleUrl: './vehicle-page.component.css'
})

export class VehiclePageComponent implements OnInit {
  showModal = false;
  vehicles: Vehicle[] = [];
  role: string | null = null; // 🔹 aquí guardaremos el rol

  constructor(private vehicleService: VehicleService,private mechanicService:MechanicService,private driverService:DriverService,private userService:UserService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.role = localStorage.getItem('role');
    this.loadVehicles();
  }

  loadVehicles(): void {
    const role = localStorage.getItem('role');
    const driverId = Number(localStorage.getItem('driverId'));
    const mechanicId = Number(localStorage.getItem('mechanicId'));

    this.vehicleService.getAll().subscribe({
      next: (allVehicles) => {
        let filteredVehicles: VehicleWithNames[] = [];

        if (role === 'driver') {
          filteredVehicles = allVehicles.filter(v => v.driverId === driverId);
        } else if (role === 'mechanic') {
          filteredVehicles = allVehicles.filter(v => v.mechanicId === mechanicId);
        }

        const requests = filteredVehicles.map(vehicle => {
          if (role === 'driver' && vehicle.mechanicId !== null) {
            return this.mechanicService.getById(vehicle.mechanicId!).pipe(
              switchMap(mechanic => {
                return this.userService.getById(mechanic.userId).pipe(
                  map(user => {
                    vehicle.mechanicName = user.username; // o `${user.firstName} ${user.lastName}`
                    return vehicle;
                  })
                );
              })
            );
          } else if (role === 'mechanic' && vehicle.driverId !== null) {
            return this.driverService.getById(vehicle.driverId!).pipe(
              switchMap(driver => {
                return this.userService.getById(driver.userId).pipe(
                  map(user => {
                    vehicle.driverName = user.username;
                    return vehicle;
                  })
                );
              })
            );
          } else {
            return of(vehicle);
          }
        });

        forkJoin(requests).subscribe({
          next: (vehiclesWithNames) => {
            this.vehicles = vehiclesWithNames;
          }
        });
      },
      error: (err) => {
        console.error('Error al obtener vehículos', err);
        this.snackBar.open('Error al cargar vehículos', '', { duration: 2000 });
      }
    });
  }

  handleFormSubmit(formData: any) {
    const driverId = Number(localStorage.getItem('driverId'));

    const newVehicle = new Vehicle({
      make: formData.make,
      model: formData.model,
      year: formData.year,
      plate: formData.plate,
      driverId: driverId,
      mechanicId: null  // 🔧 importante: enviar null, no 0
    });

    this.vehicleService.create(newVehicle).subscribe({
      next: () => {
        this.snackBar.open('Vehículo creado con éxito', '', { duration: 2000 });
        this.showModal = false;
        this.loadVehicles();
      },
      error: () => {
        this.snackBar.open('Error al crear vehículo', '', { duration: 2000 });
      }
    });
  }

}
interface VehicleWithNames extends Vehicle {
  driverName?: string;
  mechanicName?: string;
}
