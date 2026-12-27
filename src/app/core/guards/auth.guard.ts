import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../service/auth.service';

// Protège les écrans étudiants : accès réservé à un agent connecté
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Un UrlTree laisse le routeur faire lui-même la redirection
  return authService.isLoggedIn() || router.createUrlTree(['/login']);
};
