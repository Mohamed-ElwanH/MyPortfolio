import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IAboutAPI, AboutUpdate } from '../models/about.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AboutService {
  constructor(private _http: HttpClient) {}

  private apiURL = `${environment.apiUrl}/about`;

  getInfo(): Observable<IAboutAPI> {
    return this._http.get<IAboutAPI>(this.apiURL);
  }

  // PATCH /about -> updates (or creates) the single about document.
  update(data: AboutUpdate): Observable<IAboutAPI> {
    return this._http.patch<IAboutAPI>(this.apiURL, data);
  }

  // Still called by the admin About form; use update() in new code.
  addInfo(portData: AboutUpdate): Observable<IAboutAPI> {
    return this.update(portData);
  }
}
