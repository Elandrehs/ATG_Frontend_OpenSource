import { Component, Input } from '@angular/core';
import { Vehicle } from '../../models/vehicle.entity';
import { MatCardModule } from '@angular/material/card';
import { CommonModule, NgForOf, NgIf } from '@angular/common';
import { ClassicButtonComponent } from '../../../../shared/components/buttons/classic-button/classic-button.component';
import {Router} from '@angular/router';

@Component({
  selector: 'app-vehicle-list',
  standalone: true,
  imports: [
    MatCardModule,
    CommonModule,
    NgForOf,
    NgIf,
    ClassicButtonComponent
  ],
  templateUrl: './vehicle-list.component.html',
  styleUrls: ['./vehicle-list.component.css']
})
export class VehicleListComponent {
  @Input() vehicles: VehicleWithNames[] = [];

  role: string | null = localStorage.getItem('role');

  constructor(private router: Router) {}

  viewVehicle(id: number): void {
    console.log('🚗 ID del vehículo seleccionado:', id);
    localStorage.setItem('selectedVehicleId', id.toString());
    const isMechanic = this.router.url.includes('mechanic-page');
    this.router.navigate([isMechanic ? '/mechanic-page/vehicle-detail-page' : '/driver-page/vehicle-detail-page']);
  }

  getEmptyMessage(): string {
    return this.role === 'mechanic'
      ? 'No tienes ningún vehículo asignado.'
      : 'No tienes ningún vehículo agregado.';
  }
}

interface VehicleWithNames extends Vehicle {
  driverName?: string;
  mechanicName?: string;
}
