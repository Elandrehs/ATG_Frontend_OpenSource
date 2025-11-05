import { Injectable } from '@angular/core';
import {environment} from '../../../../environments/environment';
import {BaseService} from '../../../shared/services/base.service';
import {Driver} from '../models/driver.entity';
import {catchError, Observable, of, retry} from 'rxjs';

const driversResourceEndpointPath = environment.driversEndpointPath;
@Injectable({
  providedIn: 'root'
})
export class DriverService extends BaseService<Driver> {
  constructor() {
    super();
    this.resourceEndpoint=driversResourceEndpointPath;
    this.customCreatePath = `${environment.driversEndpointPath}/driver`;
  }
  getByUserId(userId: number): Observable<Driver | null> {
    const url = `${this.serverBaseUrl}${this.resourceEndpoint}/userId/${userId}`;
    return this.http.get<Driver>(url, {
      headers: { 'Content-Type': 'application/json' }
    }).pipe(
      retry(2),
      catchError((err) => {
        if (err.status === 404) return of(null); // Retorna null si no existe
        return this.handleError(err);
      })
    );
  }

}
