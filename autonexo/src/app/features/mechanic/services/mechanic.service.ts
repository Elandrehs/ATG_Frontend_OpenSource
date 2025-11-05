import { Injectable } from '@angular/core';
import {environment} from '../../../../environments/environment';
import {BaseService} from '../../../shared/services/base.service';
import {Mechanic} from '../models/mechanic.entity';
import {catchError, Observable, of, retry} from 'rxjs';

const mechanicsResourceEndpointPath = environment.mechanicsEndpointPath;
@Injectable({
  providedIn: 'root'
})
export class MechanicService extends BaseService<Mechanic> {
  constructor() {
    super();
    this.resourceEndpoint=mechanicsResourceEndpointPath;
    this.customCreatePath = `${environment.mechanicsEndpointPath}/mechanic`;
  }
  getByUserId(userId: number): Observable<Mechanic | null> {
    const url = `${this.serverBaseUrl}${this.resourceEndpoint}/userId/${userId}`;
    return this.http.get<Mechanic>(url, {
      headers: { 'Content-Type': 'application/json' }
    }).pipe(
      retry(2),
      catchError((err) => {
        if (err.status === 404) return of(null);
        return this.handleError(err);
      })
    );
  }


}
