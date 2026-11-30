import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  IEducationAPI,
  EducationCreate,
  EducationUpdate,
} from '../models/education.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EducationService {
  constructor(private _http: HttpClient) {}

  private apiURL = `${environment.apiUrl}/education`;

  getInfo(): Observable<IEducationAPI[]> {
    return this._http.get<IEducationAPI[]>(this.apiURL);
  }

  getOne(id: string): Observable<IEducationAPI> {
    return this._http.get<IEducationAPI>(`${this.apiURL}/${id}`);
  }

  create(data: EducationCreate): Observable<IEducationAPI> {
    return this._http.post<IEducationAPI>(this.apiURL, data);
  }

  update(id: string, data: EducationUpdate): Observable<IEducationAPI> {
    return this._http.put<IEducationAPI>(`${this.apiURL}/${id}`, data);
  }

  remove(id: string): Observable<IEducationAPI> {
    return this._http.delete<IEducationAPI>(`${this.apiURL}/${id}`);
  }

  // PUT /education -> deletes every existing entry, then inserts the given ones.
  replaceAll(data: IEducationAPI[]): Observable<IEducationAPI[]> {
    return this._http.put<IEducationAPI[]>(this.apiURL, data);
  }

  // Still called by the admin Education form; use replaceAll() in new code.
  addInfo(eduData: IEducationAPI[]): Observable<IEducationAPI[]> {
    return this.replaceAll(eduData);
  }
}
