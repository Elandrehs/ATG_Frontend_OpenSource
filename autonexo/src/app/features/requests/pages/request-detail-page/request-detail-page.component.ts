import { Component, OnInit } from '@angular/core';
import { VehicleRequest } from '../../models/vehicle-request.entity';
import { VehicleRequestService } from '../../services/vehicle-request.service';
import { VehicleService } from '../../../vehicles/services/vehicle.service';
import { MechanicService } from '../../../mechanic/services/mechanic.service';
import { DriverService } from '../../../driver/services/driver.service';
import { UserService } from '../../../authentication/services/user.service';
import { MaintenanceService } from '../../../maintenances/services/maintenance.service';
import {HistoryButtonComponent} from '../../../../shared/components/buttons/history-button/history-button.component';
import {
  DecisionsButtonComponent
} from '../../../../shared/components/buttons/decisions-button/decisions-button.component';
import {GobackButtonComponent} from '../../../../shared/components/buttons/goback-button/goback-button.component';
import {NgIf} from '@angular/common';
import {Maintenance} from '../../../maintenances/models/maintenance.entity';

@Component({
  selector: 'app-request-detail-page',
  templateUrl: './request-detail-page.component.html',
  styleUrl: './request-detail-page.component.css',
  imports: [
    HistoryButtonComponent,
    DecisionsButtonComponent,
    GobackButtonComponent,
    NgIf
  ],
  standalone: true
})
export class RequestDetailPageComponent implements OnInit {
  request!: VehicleRequest;
  role: 'driver' | 'mechanic' = 'driver';
  vehicleInfo = '';
  counterpartName = '';
  showDecisionButtons = false;

  constructor(
    private requestService: VehicleRequestService,
    private vehicleService: VehicleService,
    private mechanicService: MechanicService,
    private driverService: DriverService,
    private userService: UserService,
    private maintenanceService: MaintenanceService
  ) {}

  ngOnInit(): void {
    const id = localStorage.getItem('selectedRequestId');
    this.role = localStorage.getItem('role') as 'driver' | 'mechanic';

    if (id) {
      const numericId = Number(id);
      this.requestService.getById(numericId).subscribe(request => {
        this.request = request;
        this.loadVehicleInfo(request.vehicleId);
        this.loadCounterpartName();
        this.setupDecisionButtonVisibility();
      });
    }
  }

  private loadVehicleInfo(vehicleId: number): void {
    this.vehicleService.getById(vehicleId).subscribe(vehicle => {
      this.vehicleInfo = `${vehicle.make} ${vehicle.model} ${vehicle.year}`;
    });
  }

  private loadCounterpartName(): void {
    const counterpartId = this.role === 'driver' ? this.request.mechanicId : this.request.driverId;
    const counterpartService = this.role === 'driver' ? this.mechanicService : this.driverService;

    counterpartService.getById(counterpartId).subscribe(counterpart => {
      this.userService.getById(counterpart.userId).subscribe(user => {
        this.counterpartName = user.username;
      });
    });
  }

  private setupDecisionButtonVisibility(): void {
    // Solo mostrar botones si:
    // - el usuario es DRIVER y la solicitud es de mantenimiento (recibida)
    // - el usuario es MECHANIC y la solicitud es de asignacion (recibida)
    this.showDecisionButtons = (
      (this.role === 'driver' && this.request.type === 'maintenance') ||
      (this.role === 'mechanic' && this.request.type === 'assignment')
    ) && !this.request.accepted;
  }

  // === FUNCIONES PARA ACEPTAR ===
  acceptMaintenance(): void {
    const updatedRequest = { ...this.request, accepted: true };
    this.requestService.updateRequest(this.request.id, updatedRequest).subscribe(() => {
      this.request.accepted = true;

      const newMaintenance = new Maintenance({
        title: this.request.title,
        description: this.request.description,
        budget: this.request.budget,
        vehicleId: this.request.vehicleId,
        mechanicId: this.request.mechanicId,
        driverId: this.request.driverId,
        requestId: this.request.id,
        isCompleted: false
      });
      this.maintenanceService.create(newMaintenance).subscribe();
    });
  }

  acceptAssignment(): void {
    const updatedRequest = { ...this.request, accepted: true };

    this.requestService.updateRequest(this.request.id, updatedRequest).subscribe(() => {
      this.request.accepted = true;

      // Ahora actualiza solo el mechanicId del vehículo
      this.vehicleService.updateMechanic(this.request.vehicleId, this.request.mechanicId).subscribe();
    });
  }


  // === FUNCIONES PARA DENEGAR ===
  denyMaintenance(): void {
    const updatedRequest = { ...this.request, accepted: false };
    this.requestService.updateRequest(this.request.id, updatedRequest).subscribe();
  }

  denyAssignment(): void {
    this.vehicleService.getById(this.request.vehicleId).subscribe(vehicle => {
      const updatedVehicle = { ...vehicle, mechanicId: null };
      this.vehicleService.update(vehicle.id, updatedVehicle).subscribe();
    });
  }
}
