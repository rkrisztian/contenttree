import { ApiPaths } from '@/app/api/schema';
import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  if (!authService.isAuthenticated() || !isProtectedPath(req)) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: { Authorization: `Bearer ${authService.loginData()!.token}` },
    }),
  ).pipe(
    tap({
      error: (response: HttpErrorResponse) => {
        if (response.status === 401) {
          void authService.logout();
        }
      },
    }),
  );
};

const isProtectedPath = (req: HttpRequest<unknown>) => {
  const pathname =
    req.url.startsWith('http://') || req.url.startsWith('https://')
      ? new URL(req.url).pathname
      : req.url;

  return pathname.startsWith(ApiPaths.listTree);
};
