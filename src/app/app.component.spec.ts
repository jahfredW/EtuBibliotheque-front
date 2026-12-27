import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from './core/service/auth.service';
import { AuthMockService } from './core/service/auth-mock.service';

describe('AppComponent', () => {
  // préparer
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      // Nécessaire pour les routerLink de la barre de navigation
      // La doublure remplace le vrai AuthService (connecté par défaut)
      providers: [
        provideRouter([]),
        { provide: AuthService, useClass: AuthMockService },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    // act - agir -> créer le composant
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    // vérifier -> expect
    expect(app).toBeTruthy(); // existe ( ni null, undefined ou false.)
  });

  it(`should have the 'etudiant-frontend' title`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('etudiant-frontend');
  });

  it("déconnecte et retourne à l'accueil", () => {
    // Préparer : on crée le composant et on surveille la navigation
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const navigate = jest
      .spyOn(TestBed.inject(Router), 'navigate')
      .mockResolvedValue(true);

    // Agir, puis vérifier les deux effets
    app.logout();
    const authService = TestBed.inject(AuthService);
    expect(authService.isLoggedIn()).toBe(false);

    // vérification de la redirection
    expect(navigate).toHaveBeenCalledWith(['/']);
  });
});
