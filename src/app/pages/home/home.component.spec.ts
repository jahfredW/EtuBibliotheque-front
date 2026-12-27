import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home.component';
import { AuthService } from '../../core/service/auth.service';
import { AuthMockService } from '../../core/service/auth-mock.service';

describe('HomeComponent', () => {
  // Affiche la page avec un agent connecté ou non et rend ses liens
  const liens = (connecte: boolean): (string | null)[] => {
    const auth = new AuthMockService();
    auth.loggedIn = connecte;
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const ancres: NodeListOf<HTMLAnchorElement> = fixture.nativeElement.querySelectorAll('a');
    return Array.from(ancres).map((a) => a.getAttribute('href'));
  };

  it('propose les étudiants à un agent connecté', () => {
    expect(liens(true)).toContain('/students');
  });

  it('propose la connexion sinon', () => {
    expect(liens(false)).toContain('/login');
  });
});
