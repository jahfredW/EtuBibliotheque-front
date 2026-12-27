import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { RegisterComponent } from './register.component';
import { UserService } from '../../core/service/user.service';
import { UserMockService } from '../../core/service/user-mock.service';

const SAISIE = { firstName: 'Ada', lastName: 'Lovelace', login: 'ada', password: 'secret' };

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let register: jest.SpyInstance;
  let navigate: jest.SpyInstance;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterComponent],
      // useClass : Angular crée une instance du double
      providers: [provideRouter([]), { provide: UserService, useClass: UserMockService }],
    }).compileComponents();

    register = jest.spyOn(TestBed.inject(UserService), 'register');
    navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("n'envoie rien si le formulaire est vide", () => {
    component.onSubmit();
    expect(register).not.toHaveBeenCalled();
  });

  it('inscrit puis redirige vers la connexion', () => {
    register.mockReturnValue(of({}));
    component.registerForm.setValue(SAISIE);
    component.onSubmit();

    expect(register).toHaveBeenCalledWith(SAISIE);
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it('affiche le message du serveur en cas de refus', () => {
    register.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 400, error: { message: 'Login déjà pris' } })),
    );
    component.registerForm.setValue(SAISIE);
    component.onSubmit();
    fixture.detectChanges();

    expect(component.errorMessage).toBe('Login déjà pris');
    expect(component.loading).toBe(false);
  });

  it('vide le formulaire avec Reset', () => {
    component.registerForm.setValue(SAISIE);
    component.submitted = true;
    component.onReset();

    expect(component.submitted).toBe(false);
    expect(component.registerForm.value.login).toBeNull();
  });
});
