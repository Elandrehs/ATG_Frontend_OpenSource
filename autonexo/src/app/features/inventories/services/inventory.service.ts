import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { BaseService } from '../../../shared/services/base.service';
import { Inventory } from '../models/inventory.entity';
import { catchError, Observable, retry, throwError } from 'rxjs';
import { HttpHeaders } from '@angular/common/http';

const inventoriesResourceEndpointPath = environment.inventoriesEndpointPath;

@Injectable({
  providedIn: 'root'
})
export class InventoryService extends BaseService<Inventory> {
  constructor() {
    super();
    this.resourceEndpoint = inventoriesResourceEndpointPath;
    this.customCreatePath = `${inventoriesResourceEndpointPath}/inventory`;
  }

  getByMechanicId(mechanicId: number): Observable<Inventory[]> {
    const url = `${this.resourcePath()}/mechanic/${mechanicId}`;
    console.log('🔍 Requesting:', url);

    return this.http.get<Inventory[]>(url, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    }).pipe(
      retry(2),
      catchError(error => {
        console.error('❌ Error in getByMechanicId:', error);
        return throwError(() => new Error('Error al obtener inventarios por mechanicId.'));
      })
    );
  }


}
