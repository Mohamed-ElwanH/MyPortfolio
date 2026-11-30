import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { tap, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface LoginResponse {
  token: string;
  expiresIn: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'auth_token';

  private _http = inject(HttpClient);

  login(username: string, password: string): Observable<LoginResponse> {
    return this._http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, { username, password }).pipe(
      tap((res) => {
        try {
          sessionStorage.setItem(this.TOKEN_KEY, res.token);
        } catch {}
      })
    );
  }

  logout(): void {
    try {
      sessionStorage.removeItem(this.TOKEN_KEY);
    } catch {}
  }

  getToken(): string | null {
    try {
      return sessionStorage.getItem(this.TOKEN_KEY);
    } catch {
      return null;
    }
  }

  private getExp(token: string): number | null {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const payload = parts[1];
      // base64url to base64
      let base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      // pad
      const pad = base64.length % 4;
      if (pad) {
        base64 += '='.repeat(4 - pad);
      }
      const decoded = atob(base64);
      const parsed = JSON.parse(decoded);
      if (typeof parsed.exp === 'number') {
        return parsed.exp;
      }
      return null;
    } catch {
      return null;
    }
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    const exp = this.getExp(token);
    if (exp === null) return false;
    return exp * 1000 > Date.now();
  }

  me(): Observable<unknown> {
    return this._http.get(`${environment.apiUrl}/auth/me`);
  }
}