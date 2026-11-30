import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  IMessagesAPI,
  MessageStatus,
  MessagesCreate,
} from '../models/messages.model';
import { environment } from '../../../environments/environment';

// create() is public; every other method here calls an admin-protected route.
@Injectable({ providedIn: 'root' })
export class MessagesService {
  constructor(private _http: HttpClient) {}

  private apiURL = `${environment.apiUrl}/messages`;

  // POST /messages -> contact-form submission; the server sets date and status.
  create(data: MessagesCreate): Observable<IMessagesAPI> {
    return this._http.post<IMessagesAPI>(this.apiURL, data);
  }

  // GET /messages?status=<unread|read> (status optional)
  getAll(status?: MessageStatus): Observable<IMessagesAPI[]> {
    return this._http.get<IMessagesAPI[]>(this.apiURL, {
      params: status ? { status } : {},
    });
  }

  getOne(id: string): Observable<IMessagesAPI> {
    return this._http.get<IMessagesAPI>(`${this.apiURL}/${id}`);
  }

  // PATCH /messages/:id -> only the status can change.
  updateStatus(id: string, status: MessageStatus): Observable<IMessagesAPI> {
    return this._http.patch<IMessagesAPI>(`${this.apiURL}/${id}`, { status });
  }

  remove(id: string): Observable<IMessagesAPI> {
    return this._http.delete<IMessagesAPI>(`${this.apiURL}/${id}`);
  }
}
