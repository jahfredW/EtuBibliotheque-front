import { HttpErrorResponse } from '@angular/common/http';

// Message du serveur s'il existe, sinon le code HTTP
export function errorMessage(error: HttpErrorResponse): string {
  return error.error?.message ?? error.error?.detail ?? `Erreur serveur (${error.status}).`;
}
