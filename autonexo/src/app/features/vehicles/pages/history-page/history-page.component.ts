import { Component, OnInit } from '@angular/core';
import { DriverService } from '../../../driver/services/driver.service';
import { MechanicService } from '../../../mechanic/services/mechanic.service';
import { UserService } from '../../../authentication/services/user.service';

import { CommonModule } from '@angular/common';
import { GobackButtonComponent } from '../../../../shared/components/buttons/goback-button/goback-button.component';
import {Maintenance} from '../../../maintenances/models/maintenance.entity';
import {MaintenanceService} from '../../../maintenances/services/maintenance.service';
import {VehicleService} from '../../services/vehicle.service';

@Component({
  selector: 'app-history-page',
  standalone: true,
  imports: [CommonModule, GobackButtonComponent],
  templateUrl: './history-page.component.html',
  styleUrls: ['./history-page.component.css']
})
export class HistoryPageComponent implements OnInit {
  completedMaintenances: Array<Maintenance & {
    driverUsername: string;
    mechanicUsername: string;
    vehicleMake: string;
    vehicleModel: string;
    vehicleYear: number;
  }> = [];

  constructor(
    private maintenanceService: MaintenanceService,
    private vehicleService: VehicleService,
    private driverService: DriverService,
    private mechanicService: MechanicService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    const vehicleId = Number(localStorage.getItem('selectedVehicleId'));
    if (!vehicleId) return;

    this.maintenanceService.getByVehicleId(vehicleId).subscribe({
      next: (maintenances) => {
        const completed = maintenances.filter(m => m.isCompleted);

        const enriched$ = completed.map(async (m) => {
          const driver = await this.driverService.getById(m.driverId).toPromise();
          const mechanic = await this.mechanicService.getById(m.mechanicId).toPromise();
          const vehicle = await this.vehicleService.getById(m.vehicleId).toPromise();

          if (!driver || !mechanic || !vehicle) {
            console.warn('❗ Faltan datos para mantenimiento', m.id);
            return null;
          }

          const driverUser = await this.userService.getById(driver.userId).toPromise();
          const mechanicUser = await this.userService.getById(mechanic.userId).toPromise();

          if (!driverUser || !mechanicUser) {
            console.warn('❗ Faltan usuarios para mantenimiento', m.id);
            return null;
          }

          return {
            ...m,
            driverUsername: driverUser.username,
            mechanicUsername: mechanicUser.username,
            vehicleMake: vehicle.make,
            vehicleModel: vehicle.model,
            vehicleYear: Number(vehicle.year)  // ✅ conversión aquí
          };
        });

        Promise.all(enriched$).then(results => {
          this.completedMaintenances = results.filter((r): r is NonNullable<typeof r> => r !== null);
        });
      },
      error: () => {
        console.error('❌ Error al obtener mantenimientos del vehículo');
      }
    });
  }

}
