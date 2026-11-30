import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ISkillsAPI, SkillsCreate, SkillsUpdate } from '../models/skills.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SkillsService {
  constructor(private _http: HttpClient) {}

  private apiURL = `${environment.apiUrl}/skills`;

  getAll(): Observable<ISkillsAPI[]> {
    return this._http.get<ISkillsAPI[]>(this.apiURL);
  }

  getOne(id: string): Observable<ISkillsAPI> {
    return this._http.get<ISkillsAPI>(`${this.apiURL}/${id}`);
  }

  create(data: SkillsCreate): Observable<ISkillsAPI> {
    return this._http.post<ISkillsAPI>(this.apiURL, data);
  }

  update(id: string, data: SkillsUpdate): Observable<ISkillsAPI> {
    return this._http.put<ISkillsAPI>(`${this.apiURL}/${id}`, data);
  }

  remove(id: string): Observable<ISkillsAPI> {
    return this._http.delete<ISkillsAPI>(`${this.apiURL}/${id}`);
  }
}
