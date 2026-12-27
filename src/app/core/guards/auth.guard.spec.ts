import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../service/auth.service';
import { AuthMockService } from '../service/auth-mock.service';

describe('authGuard', () => {
  let auth: AuthMockService;

  // Le guard utilise inject() : il doit s'exécuter dans un contexte d'injection
  const executer = () =>
    TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

  beforeEach(() => {
    auth = new AuthMockService();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
  });

  it('laisse passer un agent connecté', () => {
    expect(executer()).toBe(true);
  });

  it('redirige vers /login sinon', () => {
    auth.loggedIn = false;
    const resultat = executer() as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(resultat)).toBe('/login');
  });
});
