import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import {VehicleRequestService} from '../../services/vehicle-request.service';
import {VehicleService} from '../../../vehicles/services/vehicle.service';
import {MechanicService} from '../../../mechanic/services/mechanic.service';
import {DriverService} from '../../../driver/services/driver.service';
import {RequestListComponent} from '../../components/request-list/request-list.component';
import {ClassicButtonComponent} from '../../../../shared/components/buttons/classic-button/classic-button.component';
import {VehicleRequest} from '../../models/vehicle-request.entity';
import {UserService} from '../../../authentication/services/user.service';

@Component({
  selector: 'app-requests-page',
  templateUrl: './request-page.component.html',
  imports: [
    RequestListComponent,
    ClassicButtonComponent
  ],
  styleUrls: ['./request-page.component.css']
})
export class RequestPageComponent implements OnInit {
  allRequests: VehicleRequest[] = [];
  filteredRequests: any[] = [];
// 💡 Nueva propiedad auxiliar
  private requestDisplayData: { [id: number]: { vehicle: string } } = {};

  viewingSent = true;
  requestType: 'assignment' | 'maintenance' = 'assignment';
  role: 'driver' | 'mechanic' = 'driver';

  constructor(
    private requestService: VehicleRequestService,
    private vehicleService: VehicleService,
    private mechanicService: MechanicService,
    private userService: UserService,
    private driverService: DriverService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.role = localStorage.getItem('role') as 'driver' | 'mechanic';
    this.requestType = this.role === 'driver' ? 'assignment' : 'maintenance';
    this.loadRequests(); // ✅
  }


  toggleView(sent: boolean): void {
    this.viewingSent = sent;
    this.filterRequests();
  }
  loadRequests(): void {
    const id = Number(localStorage.getItem(this.role === 'driver' ? 'driverId' : 'mechanicId'));
    const request$ = this.role === 'driver'
      ? this.requestService.getByDriverId(id)
      : this.requestService.getByMechanicId(id);

    forkJoin({
      requests: request$,
      vehicles: this.vehicleService.getAll(),
      mechanics: this.mechanicService.getAll()
    }).subscribe({
      next: ({ requests, vehicles, mechanics }) => {
        this.allRequests = requests;

        this.requestDisplayData = {}; // Limpia antes de llenar

        this.allRequests.forEach(req => {
          const vehicle = vehicles.find(v => v.id === req.vehicleId);
          const vehicleName = vehicle ? `${vehicle.make} ${vehicle.model} ${vehicle.year}` : 'Desconocido';

          // Llena correctamente el mapa auxiliar
          this.requestDisplayData[req.id] = { vehicle: vehicleName };
        });


        this.filterRequests();
      },
      error: (err) => {
        console.error('❌ Error al cargar data:', err);
      }
    });

  }


  filterRequests(): void {
    const sent = this.viewingSent;
    const role = this.role;

    const isSentByUser = (req: VehicleRequest) =>
      (role === 'driver' && req.type === 'assignment') ||
      (role === 'mechanic' && req.type === 'maintenance');

    this.filteredRequests = this.allRequests
      .filter(req => sent ? isSentByUser(req) : !isSentByUser(req))
      .map(req => ({
        id: req.id,
        type: req.type,
        vehicle: this.requestDisplayData[req.id]?.vehicle || 'Desconocido'
      }));
  }



  viewRequest(id: number): void {
    localStorage.setItem('selectedRequestId', id.toString());
    console.log('✅ selectedRequestId guardado:', localStorage.getItem('selectedRequestId'));

    const role = localStorage.getItem('role'); // 'driver' o 'mechanic'

    const path = role === 'mechanic'
      ? '/mechanic-page/request-detail-page'
      : '/driver-page/request-detail-page';

    this.router.navigate([path]);
  }

}
