import { Component, OnInit } from '@angular/core';
import { Maintenance } from '../../models/maintenance.entity';
import { MaintenanceService } from '../../services/maintenance.service';
import { MechanicService } from '../../../mechanic/services/mechanic.service';
import { DriverService } from '../../../driver/services/driver.service';
import { UserService } from '../../../authentication/services/user.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { GobackButtonComponent } from '../../../../shared/components/buttons/goback-button/goback-button.component';
import { ClassicButtonComponent } from '../../../../shared/components/buttons/classic-button/classic-button.component';

@Component({
  selector: 'app-maintenance-detail-page',
  standalone: true,
  imports: [
    CommonModule,
    GobackButtonComponent,
    ClassicButtonComponent
  ],
  templateUrl: './maintenance-detail-page.component.html',
  styleUrls: ['./maintenance-detail-page.component.css']
})
export class MaintenanceDetailPageComponent implements OnInit {
  maintenance!: Maintenance;
  role: 'driver' | 'mechanic' = 'driver';
  otherUserName: string = '';

  constructor(
    private maintenanceService: MaintenanceService,
    private mechanicService: MechanicService,
    private driverService: DriverService,
    private userService: UserService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const role = localStorage.getItem('role') as 'driver' | 'mechanic';
    this.role = role ?? 'driver';

    const maintenanceId = Number(localStorage.getItem('selectedMaintenanceId'));
    const vehicleId = Number(localStorage.getItem('selectedVehicleId'));

    if (!maintenanceId || !vehicleId) return;

    this.maintenanceService.getByVehicleId(vehicleId).subscribe({
      next: (maintenances) => {
        const maintenance = maintenances.find(m => m.id === maintenanceId);
        if (maintenance) {
          this.maintenance = maintenance;
          this.loadOtherUserName();
        } else {
          console.error('❌ Mantenimiento no encontrado');
        }
      },
      error: () => {
        console.error('❌ Error al obtener mantenimientos');
      }
    });
  }

  loadOtherUserName(): void {
    const otherId = this.role === 'mechanic'
      ? this.maintenance.driverId
      : this.maintenance.mechanicId;

    const service = this.role === 'mechanic'
      ? this.driverService
      : this.mechanicService;

    service.getById(otherId).subscribe({
      next: (otherUser) => {
        this.userService.getById(otherUser.userId).subscribe(user => {
          this.otherUserName = user.username;
        });
      },
      error: () => {
        console.error('❌ No se pudo obtener el usuario contrario');
      }
    });
  }

  onComplete(): void {
    if (!this.maintenance || !this.maintenance.id) return;

    this.maintenanceService.markAsCompleted(this.maintenance.id).subscribe({
      next: () => {
        this.maintenance.isCompleted = true;
        this.snackBar.open('✔ Mantenimiento completado', '', { duration: 2000 });
      },
      error: () => {
        console.error('❌ No se pudo completar el mantenimiento');
      }
    });
  }
}
