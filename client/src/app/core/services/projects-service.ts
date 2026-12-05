import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  IProjectsAPI,
  ProjectsCreate,
  ProjectsUpdate,
} from '../models/projects.models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  constructor(private _http: HttpClient) {}

  private apiURL = `${environment.apiUrl}/projects`;

  getInfo(): Observable<IProjectsAPI[]> {
    return this._http.get<IProjectsAPI[]>(this.apiURL);
  }

  getOne(id: string): Observable<IProjectsAPI> {
    return this._http.get<IProjectsAPI>(`${this.apiURL}/${id}`);
  }

  create(data: ProjectsCreate): Observable<IProjectsAPI> {
    return this._http.post<IProjectsAPI>(this.apiURL, data);
  }

  update(id: string, data: ProjectsUpdate): Observable<IProjectsAPI> {
    return this._http.put<IProjectsAPI>(`${this.apiURL}/${id}`, data);
  }

  remove(id: string): Observable<IProjectsAPI> {
    return this._http.delete<IProjectsAPI>(`${this.apiURL}/${id}`);
  }

  // PUT /projects/reorder -> saves the display order; body { ids: [...] },
  // the server returns the list sorted by the new order.
  reorder(ids: string[]): Observable<IProjectsAPI[]> {
    return this._http.put<IProjectsAPI[]>(`${this.apiURL}/reorder`, { ids });
  }

  // PUT /projects -> deletes every existing project, then inserts the given ones.
  replaceAll(data: IProjectsAPI[]): Observable<IProjectsAPI[]> {
    return this._http.put<IProjectsAPI[]>(this.apiURL, data);
  }

  // Still called by the admin Projects form; use replaceAll() in new code.
  addInfo(projData: IProjectsAPI[]): Observable<IProjectsAPI[]> {
    return this.replaceAll(projData);
  }
}
