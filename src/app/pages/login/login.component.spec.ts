import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';

import { LoginComponent } from './login.component';
import { UserService } from '../../core/service/user.service';
import { UserMockService } from '../../core/service/user-mock.service';
import { AuthService } from '../../core/service/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        // Nécessaire pour le routerLink du template
        provideRouter([]),
        // useClass : Angular crée une instance du double
        { provide: UserService, useClass: UserMockService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Vérifie que le composant se construit
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("n'appelle pas le serveur si le formulaire est vide", () => {
    // Préparer : on surveille la méthode login de la doublure
    const login = jest.spyOn(TestBed.inject(UserService), 'login');

    // Agir (équivalent du clic sur le bouton), puis vérifier
    component.onSubmit();
    expect(login).not.toHaveBeenCalled();
  });

  it('enregistre le token et redirige après une connexion réussie', () => {
    // Préparer : on surveille la navigation sans changer de page
    const navigate = jest
      .spyOn(TestBed.inject(Router), 'navigate')
      .mockResolvedValue(true);

    // Remplir le formulaire, agir, puis vérifier les deux effets
    component.loginForm.setValue({
      login: 'fred',
      password: 'toto',
    });

    // act
    component.onSubmit();

    // on injecte le authService
    const authService = TestBed.inject(AuthService);

    //vérification
    expect(authService.getToken()).toBe('faux-token');
    expect(navigate).toHaveBeenCalledWith(['/students']);
  });

  // 401 : mauvais identifiants ; autre code : message du serveur ou message générique
  it.each([
    [401, null, 'Identifiant ou mot de passe incorrect.'],
    [500, { message: 'base indisponible' }, 'Connexion impossible : base indisponible'],
    [500, null, 'Connexion impossible : erreur serveur.'],
  ])('affiche le bon message pour une erreur %i', (status, error, attendu) => {
    jest
      .spyOn(TestBed.inject(UserService), 'login')
      .mockReturnValue(throwError(() => new HttpErrorResponse({ status, error })));

    component.loginForm.setValue({ login: 'fred', password: 'toto' });
    component.onSubmit();
    fixture.detectChanges();

    expect(component.errorMessage).toBe(attendu);
    expect(component.loading).toBe(false);
  });
});
