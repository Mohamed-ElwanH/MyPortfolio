import { inject } from '@angular/core';
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth-service';
import { environment } from '../../../environments/environment';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const apiUrl = environment.apiUrl + '/';
  const isApiRequest = req.url.startsWith(apiUrl);
  const isLoginRequest = req.method === 'POST' && req.url === `${environment.apiUrl}/auth/login`;
  const isMessagesRequest = req.method === 'POST' && req.url === `${environment.apiUrl}/messages`;

  let newReq = req;

  if (isApiRequest && !isLoginRequest && !isMessagesRequest) {
    const token = authService.getToken();
    if (token) {
      newReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
  }

  return next(newReq).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && err.status === 401 && isApiRequest && !isLoginRequest) {
        const currentUrl = router.url;
        authService.logout();
        if (!currentUrl.startsWith('/admin/login')) {
          router.navigate(['/admin/login'], {
            queryParams: { returnUrl: currentUrl }
          });
        }
      }
      return throwError(() => err);
    })
  );
};