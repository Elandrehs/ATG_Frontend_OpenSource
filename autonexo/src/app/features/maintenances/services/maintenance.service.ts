import { Injectable } from '@angular/core';
import {environment} from '../../../../environments/environment';
import {BaseService} from '../../../shared/services/base.service';
import {catchError, Observable, of, retry, throwError} from 'rxjs';
import {Maintenance} from '../models/maintenance.entity';

const maintenancesResourceEndpointPath = environment.maintenancesEndpointPath;

@Injectable({
  providedIn: 'root'
})
export class MaintenanceService extends BaseService<Maintenance> {
  constructor() {
    super();
    this.resourceEndpoint=maintenancesResourceEndpointPath;
    this.customCreatePath = `${environment.maintenancesEndpointPath}/maintenance`;
  }
  getByVehicleId(vehicleId: number): Observable<Maintenance[]> {
    const url = `${this.serverBaseUrl}${this.resourceEndpoint}/vehicle/${vehicleId}`;
    return this.http.get<Maintenance[]>(url).pipe(
      retry(2),
      catchError((err) => {
        console.error('Error al obtener maintenances por vehicleId:', err);
        return of([]);
      })
    );
  }
// maintenance.service.ts
  markAsCompleted(maintenanceId: number): Observable<any> {
    const url = `${this.serverBaseUrl}${this.resourceEndpoint}/${maintenanceId}`;
    const body = { isCompleted: 'true' }; // ✅ string como lo pide tu backend

    return this.http.put<any>(
      url,
      JSON.stringify(body),
      {
        headers: { 'Content-Type': 'application/json' }
      }
    ).pipe(
      retry(2),
      catchError((err) => {
        console.error('❌ Error al completar el mantenimiento:', err);
        return throwError(() => err);
      })
    );
  }

}
