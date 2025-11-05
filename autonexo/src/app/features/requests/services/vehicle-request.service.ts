import { Injectable } from '@angular/core';
import {environment} from '../../../../environments/environment';
import {BaseService} from '../../../shared/services/base.service';
import {VehicleRequest} from '../models/vehicle-request.entity';
import {catchError, Observable, of, retry, throwError} from 'rxjs';

const requestsResourceEndpointPath = environment.requestsEndpointPath;
@Injectable({
  providedIn: 'root'
})
export class VehicleRequestService extends BaseService<VehicleRequest> {
  constructor() {
    super();
    this.resourceEndpoint=requestsResourceEndpointPath;
  }
  getByDriverId(driverId: number): Observable<VehicleRequest[]> {
    const url = `${this.serverBaseUrl}${this.resourceEndpoint}/driver/${driverId}`;
    return this.http.get<VehicleRequest[]>(url).pipe(
      retry(2),
      catchError((err) => {
        console.error('Error al obtener requests por driverId:', err);
        return of([]);
      })
    );
  }

  getByMechanicId(mechanicId: number): Observable<VehicleRequest[]> {
    const url = `${this.serverBaseUrl}${this.resourceEndpoint}/mechanic/${mechanicId}`;
    return this.http.get<VehicleRequest[]>(url).pipe(
      retry(2),
      catchError((err) => {
        console.error('Error al obtener requests por mechanicId:', err);
        return of([]);
      })
    );
  }
  updateRequest(id: number, request: VehicleRequest): Observable<VehicleRequest> {
    const url = `${this.serverBaseUrl}${this.resourceEndpoint}/request/${id}`;
    return this.http.put<VehicleRequest>(
      url,
      JSON.stringify(request),
      {
        headers: { 'Content-Type': 'application/json' }
      }
    ).pipe(
      retry(2),
      catchError((err) => {
        console.error('Error al actualizar request:', err);
        return throwError(() => err);
      })
    );
  }

}
