import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { BaseService } from '../../../shared/services/base.service';
import { Item } from '../models/item.entity';
import { HttpHeaders } from '@angular/common/http';
import { Observable, catchError, retry, throwError } from 'rxjs';

const itemsEndpointPath = environment.itemsEndpointPath;

@Injectable({
  providedIn: 'root'
})
export class ItemService extends BaseService<Item> {
  constructor() {
    super();
    this.resourceEndpoint = itemsEndpointPath;
    this.customCreatePath = `${itemsEndpointPath}/item`;
  }

  getByInventoryId(inventoryId: number): Observable<Item[]> {
    return this.http.get<Item[]>(`https://autonexo-app-hnb8dqewdkgxdvev.canadacentral-01.azurewebsites.net/api/v1/items/inventory/${inventoryId}`, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    }).pipe(
      retry(2),
      catchError(error => {
        console.error('❌ Error in getByInventoryId:', error);
        return throwError(() => new Error('Error al obtener items del inventario.'));
      })
    );
  }

  createItem(item: Item): Observable<Item> {
    return this.http.post<Item>(
      `https://autonexo-app-hnb8dqewdkgxdvev.canadacentral-01.azurewebsites.net/api/v1/items/item`,
      JSON.stringify(item),
      {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        })
      }
    ).pipe(
      catchError(err => {
        console.error('❌ Error en createItem:', err);
        return throwError(() => new Error('Error al crear item'));
      })
    );
  }
}
