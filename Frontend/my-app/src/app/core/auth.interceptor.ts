import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const token = auth.token;

  const isAuthRequest = request.url.includes('/login')
    || request.url.includes('/register')
    || request.url.includes('/refresh-token');

  const outgoing = token && !isAuthRequest
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` }, withCredentials: true })
    : request.clone({ withCredentials: true });

  return next(outgoing);
};
