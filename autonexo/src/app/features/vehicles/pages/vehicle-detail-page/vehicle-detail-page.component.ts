import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { UserService } from '../../../authentication/services/user.service';
import {Router} from '@angular/router';
import {Vehicle} from '../../models/vehicle.entity';
import {VehicleService} from '../../services/vehicle.service';
import {DriverService} from '../../../driver/services/driver.service';
import {MechanicService} from '../../../mechanic/services/mechanic.service';
import {HistoryButtonComponent} from '../../../../shared/components/buttons/history-button/history-button.component';
import {
  AddRequestButtonComponent
} from '../../../../shared/components/buttons/add-request-button/add-request-button.component';
import {
  AddReparationButtonComponent
} from '../../../../shared/components/buttons/add-reparation-button/add-reparation-button.component';
import {GobackButtonComponent} from '../../../../shared/components/buttons/goback-button/goback-button.component';
import {NgIf} from '@angular/common';
import {RequestFormModalComponent} from '../../../requests/components/request-form-modal/request-form-modal.component';
import {RequestType} from '../../../requests/models/vehicle-request.entity';
import {forkJoin, map} from 'rxjs';
import {MatSnackBar} from '@angular/material/snack-bar';
import {VehicleRequestService} from '../../../requests/services/vehicle-request.service';
import {MaintenanceListComponent} from '../../../maintenances/components/maintenance-list/maintenance-list.component';
import {MaintenanceService} from '../../../maintenances/services/maintenance.service';
import {Maintenance} from '../../../maintenances/models/maintenance.entity';
import {InventoryService} from '../../../inventories/services/inventory.service';
import {ItemService} from '../../../inventories/services/item.service';

@Component({
  selector: 'app-vehicle-detail-page',
  templateUrl: './vehicle-detail-page.component.html',
  styleUrls: ['./vehicle-detail-page.component.css'],
  encapsulation: ViewEncapsulation.None,
  imports: [
    HistoryButtonComponent,
    AddRequestButtonComponent,
    AddReparationButtonComponent,
    GobackButtonComponent,
    NgIf,
    RequestFormModalComponent,
    MaintenanceListComponent
  ]
})
export class VehicleDetailPageComponent implements OnInit {
  vehicle!: Vehicle;
  otherUserName: string = 'Aún no asignado';
  role: 'driver' | 'mechanic' = 'driver';
  mechanics: { id: number; username: string }[] = [];
  maintenances: Maintenance[] = [];
  inventories: { id: number; name: string }[] = [];
  constructor(
    private router: Router,
    private vehicleService: VehicleService,
    private driverService: DriverService,
    private mechanicService: MechanicService,
    private userService: UserService,
    private requestService: VehicleRequestService,
    private snackBar: MatSnackBar,
    private maintenanceService: MaintenanceService,
    private inventoryService: InventoryService,
    private itemService: ItemService,

  ) {}

  ngOnInit(): void {
    const url = this.router.url;
    this.role = url.includes('mechanic-page') ? 'mechanic' : 'driver';
    this.loadMechanics();

    const id = localStorage.getItem('selectedVehicleId');
    if (id) {
      const numericId = Number(id);
      this.vehicleService.getById(numericId).subscribe(vehicle => {
        this.vehicle = vehicle;

        // 🔥 SOLO AQUÍ debes cargar los mantenimientos
        this.loadMaintenances();

        if (this.role === 'driver') {
          this.mechanicService.getById(vehicle.mechanicId).subscribe(mechanic => {
            const userId = mechanic.userId;
            this.userService.getById(userId).subscribe(user => {
              this.otherUserName = `${user.username}`;
            });
          });
        } else {
          this.driverService.getById(vehicle.driverId).subscribe(driver => {
            const userId = driver.userId;
            this.userService.getById(userId).subscribe(user => {
              this.otherUserName = `${user.username}`;
            });
          });

          // ✅ Cargar inventarios del mecánico
          this.loadInventories();
        }
      });
    }
  }

  budget: number = 0;

  onInventorySelectionChanged(inventoryIds: number[]): void {
    const requests = inventoryIds.map(id => this.itemService.getByInventoryId(id));

    forkJoin(requests).subscribe({
      next: inventoriesItems => {
        let total = 0;
        inventoriesItems.forEach(items => {
          total += items.reduce((sum, item) => sum + item.price, 0);
        });
        this.budget = total;
      },
      error: () => {
        console.error('❌ Error al calcular presupuesto');
        this.budget = 0;
      }
    });
  }

  getVehicleImageUrl(): string {
    if (!this.vehicle) return '';

    const make = this.vehicle.make.toLowerCase();
    const model = this.vehicle.model.toLowerCase();
    const year = this.vehicle.year;

    return `https://i.postimg.cc/${this.getImagePath(make, model, year)}`;
  }

  private getImagePath(make: string, model: string, year: string): string {
    const fullName = `${make}-${model}-${year}`;
    const imageMap: Record<string, string> = {
      'honda-civic-2011': 'KzKBFF0q/honda-civic-2011.png',
      'honda-civic-2018': 'hPV8fDcN/honda-civic-2018.png',
      'honda-crv-2015': 'qRYcCgtH/honda-crv-2015.png',
      'honda-crv-2016': 'prFfQx8h/honda-crv-2016.png',
      'honda-fit-2011': 'tRZNGdfN/honda-fit-2011.png',
      'honda-fit-2018': 'ZYGFbBtr/honda-fit-2018.png',
      'hyundai-accent-2014': '4dMdfgrd/hyundai-accent-2014.png',
      'hyundai-accent-2018': 'QM8VSSQX/hyundai-accent-2018.png',
      'hyundai-elantra-2012': 'fy9bkPNv/hyundai-elantra-2012.png',
      'hyundai-elantra-2016': '3WQxGZrQ/hyundai-elantra-2016.png',
      'hyundai-tucson-2014': 'dVmL8gTH/hyundai-tucson-2014.png',
      'hyundai-tucson-2018': 'vBDTwB2k/hyundai-tucson-2018.png',
      'nissan-frontier-2015': 'K8yNNK0Z/nissan-frontier-2015.png',
      'nissan-frontier-2017': '02SnDGdW/nissan-frontier-2017.png',
      'nissan-sentra-2014': 'XvjkRRMm/nissan-sentra-2014.png',
      'nissan-sentra-2018': 'CMXJRrDn/nissan-sentra-2018.png',
      'nissan-versa-2014': 'cH6MHfLc/nissan-versa-2014.png',
      'nissan-versa-2017': 'HL69d6dx/nissan-versa-2017.png',
      'subaru-forester-2012': 'y8PFyLJP/subaru-forester-2012.png',
      'subaru-impreza-2015': '3x7XGswN/subaru-impreza-2015.png',
      'subaru-impreza-2018': 'CKrkWdsn/subaru-impreza-2018.png',
      'subaru-outblack-2017': 'k5gW1WKd/subaru-outblack-2017.png',
      'toyota-corolla-2014': '5yYXL0wL/toyota-corolla-2014.png',
      'toyota-corolla-2018': 'tTm1sPV9/toyota-corolla-2018.png',
      'toyota-hilux-2017': 'zD6b5Crj/toyota-hilux-2017.png',
      'toyota-prado-2015': 'gjCnDWD5/toyota-prado-2015.png',
      'toyota-yaris-2014': 'YqF4Sv2w/toyota-yaris-2014.png',
      'toyota-yaris-2018': 'QdrFKjVK/toyota-yaris-2018.png',
    };

    return imageMap[fullName] || 'KzKBFF0q/honda-civic-2011.png';
  }

  showRequestModal = false;
  requestType: RequestType | null = null;

  loadMechanics(): void {
    this.mechanicService.getAll().subscribe({
      next: (mechanicsData) => {
        const requests = mechanicsData.map((mechanic: any) =>
          this.userService.getById(mechanic.userId).pipe(
            map(user => ({
              id: mechanic.id,
              username: user.username
            }))
          )
        );

        forkJoin(requests).subscribe({
          next: (mechanicsWithUsernames) => {
            this.mechanics = mechanicsWithUsernames;
          },
          error: () => {
            console.error('No se pudieron obtener los usernames');
          }
        });
      },
      error: () => {
        console.error('No se pudieron cargar los mecánicos');
      }
    });
  }


  openRequestModal(type: 'assignment' | 'maintenance') {
    this.requestType = type;
    this.showRequestModal = true;
  }

  closeRequestModal(): void {
    this.showRequestModal = false;
    this.requestType = null;
  }


  handleRequest(requestData: Partial<any>): void {
    const role = localStorage.getItem('role');
    const vehicleId = Number(localStorage.getItem('selectedVehicleId'));
    const driverId = Number(localStorage.getItem('driverId'));
    const mechanicId = Number(localStorage.getItem('mechanicId'));
    const userId = role === 'driver'
      ? Number(localStorage.getItem('driverId'))
      : Number(localStorage.getItem('mechanicId'));


    console.log('📦 localStorage role:', role);
    console.log('📦 localStorage vehicleId:', vehicleId);
    console.log('📦 localStorage userId:', userId);
    console.log('📦 this.requestType:', this.requestType);
    console.log('➡️ handleRequest init');
    console.log({ role, vehicleId, userId, requestType: this.requestType });
    if (!role || !vehicleId || !userId || !this.requestType) {
      this.snackBar.open('Faltan datos para crear la solicitud', '', { duration: 2000 });
      return;
    }


    // 🚗 DRIVER → ASSIGNMENT
    if (role === 'driver' && this.requestType === 'assignment') {
      const selectedMechanicId = Number(requestData['mechanicId']);
      if (!selectedMechanicId) {
        this.snackBar.open('Mecánico inválido', '', { duration: 2000 });
        return;
      }

      const newRequest = {
        ...requestData,
        vehicleId,
        driverId,
        mechanicId: selectedMechanicId,
        budget: this.budget, // ✅ AÑADIDO
        accepted: false
      };

      this.sendRequestToBackend(newRequest);
    }

    // 🔧 MECHANIC → MAINTENANCE
    else if (role === 'mechanic' && this.requestType === 'maintenance') {
      const mechanicId = Number(localStorage.getItem('mechanicId'));

      this.vehicleService.getById(vehicleId).subscribe({
        next: (vehicle) => {
          if (!vehicle) {
            this.snackBar.open('Vehículo no encontrado', '', { duration: 2000 });
            return;
          }

          const newRequest = {
            ...requestData,
            vehicleId,
            mechanicId,
            driverId: vehicle.driverId,
            budget: this.budget, // ✅ AÑADIDO
            accepted: false
          };

          this.sendRequestToBackend(newRequest);
        },
        error: () => {
          this.snackBar.open('No se pudo obtener el vehículo', '', { duration: 2000 });
        }
      });
    }

    // ⚠️ Rol no válido
    else {
      this.snackBar.open('Rol o tipo de solicitud inválido', '', { duration: 2000 });
    }
  }


  sendRequestToBackend(request: any): void {
    console.log('📦 Datos a enviar al backend:', request); // ✅ Aquí imprime el request

    this.requestService.create(request).subscribe({
      next: () => {
        this.snackBar.open('Solicitud creada correctamente', '', { duration: 2000 });
        this.closeRequestModal();
      },
      error: () => {
        this.snackBar.open('Error al crear la solicitud', '', { duration: 2000 });
      }
    });

  }
  loadMaintenances(): void {
    this.maintenanceService.getByVehicleId(this.vehicle.id).subscribe({
      next: (data) => {
        this.maintenances = data;
      },
      error: (err) => {
        console.error('❌ Error al cargar mantenimientos:', err);
      }
    });
  }
  loadInventories(): void {
    if (this.role !== 'mechanic') return;

    const mechanicId = +(localStorage.getItem('mechanicId') || '0');
    if (!mechanicId) return;

    this.inventoryService.getByMechanicId(mechanicId).subscribe({
      next: (data) => {
        this.inventories = data;
      },
      error: () => {
        this.snackBar.open('No se pudieron cargar los inventarios del mecánico.', '', { duration: 2000 });
      }
    });
  }
  goToHistory(): void {
    const role = localStorage.getItem('role');
    const prefix = role === 'mechanic' ? '/mechanic-page' : '/driver-page';
    this.router.navigate([`${prefix}/history-page`]);
  }

}
