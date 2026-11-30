import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IProjectsAPI } from '../models/projects.models';
import { environment } from '../../../environments/environment';
@Injectable({ providedIn: 'root' })


export class ProjectsService {
  constructor(private _http: HttpClient) {}
  private apiURL = `${environment.apiUrl}/projects`;
  getInfo() {
    return this._http.get<IProjectsAPI[]>(this.apiURL);
  }
  addInfo(projData: Partial<IProjectsAPI[]>) {
    return this._http.put(this.apiURL, projData);
  }
  removeInfo(id: string) {
    return this._http.delete(`${this.apiURL}/${id}`);
  }
}
