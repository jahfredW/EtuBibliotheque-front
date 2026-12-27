import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

// Fabrique un faux JWT dont seule la date d'expiration compte
const tokenExpirant = (secondes: number) =>
  `entete.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + secondes }))}.signature`;

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(AuthService);
  });

  it('enregistre, relit puis efface le token', () => {
    service.saveToken('abc');
    expect(service.getToken()).toBe('abc');

    service.logout();
    expect(service.getToken()).toBeNull();
  });

  it("n'est pas connecté sans token", () => {
    expect(service.isLoggedIn()).toBe(false);
  });

  it('est connecté avec un token non expiré', () => {
    service.saveToken(tokenExpirant(3600));
    expect(service.isLoggedIn()).toBe(true);
  });

  it("n'est plus connecté avec un token expiré", () => {
    service.saveToken(tokenExpirant(-10));
    expect(service.isLoggedIn()).toBe(false);
  });

  it('refuse un token illisible', () => {
    service.saveToken('pas-un-jwt');
    expect(service.isLoggedIn()).toBe(false);
  });
});
