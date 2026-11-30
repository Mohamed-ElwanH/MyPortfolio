import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ICertificationsAPI,
  CertificationsCreate,
  CertificationsUpdate,
} from '../models/certifications.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class CertificationsService {
  constructor(private _http: HttpClient) {}

  private apiURL = `${environment.apiUrl}/certifications`;

  getAll(): Observable<ICertificationsAPI[]> {
    return this._http.get<ICertificationsAPI[]>(this.apiURL);
  }

  getOne(id: string): Observable<ICertificationsAPI> {
    return this._http.get<ICertificationsAPI>(`${this.apiURL}/${id}`);
  }

  create(data: CertificationsCreate): Observable<ICertificationsAPI> {
    return this._http.post<ICertificationsAPI>(this.apiURL, data);
  }

  update(id: string, data: CertificationsUpdate): Observable<ICertificationsAPI> {
    return this._http.put<ICertificationsAPI>(`${this.apiURL}/${id}`, data);
  }

  remove(id: string): Observable<ICertificationsAPI> {
    return this._http.delete<ICertificationsAPI>(`${this.apiURL}/${id}`);
  }
}
