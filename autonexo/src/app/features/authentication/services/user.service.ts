import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { BaseService } from '../../../shared/services/base.service';
import { User } from '../models/user.entity';
import { catchError, Observable, retry } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {AuthService} from '../../../shared/services/authentication.service';

@Injectable({
  providedIn: 'root'
})
export class UserService extends BaseService<User> {
  public authService: AuthService = inject(AuthService);

  constructor() {
    super();
    this.resourceEndpoint = environment.usersEndpointPath;
  }

  register(userPayload: {
    username: string;
    password: string;
    phoneNumber: string;
    email: string;
  }): Observable<any> {
    const url = `${this.serverBaseUrl}${environment.registerEndpointPath}`;
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    console.log('🔧 Enviando registro a:', url);
    console.log('📦 Payload:', userPayload);

    return this.http.post(url, JSON.stringify(userPayload), { headers })
      .pipe(retry(2), catchError(this.handleError));
  }

  login(credentials: {
    username: string;
    password: string;
  }): Observable<{ token: string; id: number; username: string }> {
    const url = `${this.serverBaseUrl}${environment.loginEndpointPath}`;
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post<{ token: string; id: number; username: string }>(
      url,
      JSON.stringify(credentials),
      { headers }
    ).pipe(
      retry(2),
      catchError(this.handleError)
    );
  }
}
