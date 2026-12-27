import { Injectable } from '@angular/core';

// Seul endroit qui lit et écrit le token JWT
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly key = 'token';

  getToken(): string | null {
    return localStorage.getItem(this.key);
  }

  saveToken(token: string): void {
    localStorage.setItem(this.key, token);
  }

  logout(): void {
    localStorage.removeItem(this.key);
  }

  // Connecté = token présent et non expiré (la signature, elle, est vérifiée par le back)
  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      // exp est en secondes, Date.now() en millisecondes
      return JSON.parse(atob(payload)).exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }
}
