import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../service/auth.service';

// Routes publiques du back : pas de token à envoyer
const PUBLIC_URLS = ['/api/login', '/api/register'];

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();

  // Le token ne part que vers notre API protégée
  if (!token || !request.url.startsWith('/api/') || PUBLIC_URLS.includes(request.url)) {
    return next(request);
  }

  // Une requête Angular est immuable : on en envoie une copie avec l'en-tête
  const authorized = request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

  return next(authorized).pipe(
    catchError((error: HttpErrorResponse) => {
      // 401 : token expiré ou refusé, on déconnecte
      if (error.status === 401) {
        authService.logout();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
