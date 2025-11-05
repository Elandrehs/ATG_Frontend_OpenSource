import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { BaseService } from '../../../shared/services/base.service';
import { Vehicle } from '../models/vehicle.entity';
import { catchError, Observable, retry, throwError } from 'rxjs';

const vehiclesResourceEndpointPath = environment.vehiclesEndpointPath;

@Injectable({
  providedIn: 'root'
})
export class VehicleService extends BaseService<Vehicle> {
  constructor() {
    super();
    this.resourceEndpoint = vehiclesResourceEndpointPath;
    this.customCreatePath = `${environment.vehiclesEndpointPath}/vehicle`;
  }

  getByDriverId(driverId: number): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(`${this.resourceEndpoint}/driver/${driverId}`);
  }

  getByMechanicId(mechanicId: number): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(`${this.resourceEndpoint}/mechanic/${mechanicId}`);
  }

  /**
   * ✅ Método exclusivo para actualizar solo el mechanicId
   */
  updateMechanic(vehicleId: number, mechanicId: number | null): Observable<Vehicle> {
    const url = `${this.serverBaseUrl}${this.resourceEndpoint}/${vehicleId}`;
    const body = { mechanicId };

    return this.http.put<Vehicle>(
      url,
      JSON.stringify(body),
      {
        headers: { 'Content-Type': 'application/json' }
      }
    ).pipe(
      retry(2),
      catchError((err) => {
        console.error('Error al actualizar mechanicId del vehículo:', err);
        return throwError(() => err);
      })
    );
  }
}
