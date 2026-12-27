import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { throwError } from 'rxjs';
import { StudentFormComponent } from './student-form.component';
import { StudentService } from '../../core/service/student.service';
import { StudentMockService } from '../../core/service/student-mock.service';

const SAISIE = { firstName: 'Alan', lastName: 'Turing', email: 'alan@example.com' };
const erreur = () => throwError(() => new HttpErrorResponse({ status: 500 }));

describe('StudentFormComponent', () => {
  // Sans id : ajout ; avec id : modification
  const creer = (id?: string, preparer?: (service: StudentService) => void) => {
    TestBed.configureTestingModule({
      imports: [StudentFormComponent],
      providers: [
        provideRouter([]),
        { provide: StudentService, useClass: StudentMockService },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } } },
      ],
    });
    const service = TestBed.inject(StudentService);
    preparer?.(service);
    const navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(StudentFormComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance, service, navigate };
  };

  it("n'enregistre rien si le formulaire est invalide", () => {
    const { component, service } = creer();
    const create = jest.spyOn(service, 'create');
    component.onSubmit();
    expect(create).not.toHaveBeenCalled();
  });

  it('ajoute un étudiant puis revient à la liste', () => {
    const { component, service, navigate } = creer();
    const create = jest.spyOn(service, 'create');
    component.studentForm.setValue(SAISIE);
    component.onSubmit();

    expect(create).toHaveBeenCalledWith(SAISIE);
    expect(navigate).toHaveBeenCalledWith(['/students']);
  });

  it('pré-remplit puis modifie un étudiant', () => {
    const { component, service } = creer('1');
    const update = jest.spyOn(service, 'update');
    expect(component.studentForm.value.firstName).toBe('Ada');

    component.onSubmit();
    expect(update).toHaveBeenCalledWith(1, expect.objectContaining({ firstName: 'Ada' }));
  });

  it('affiche une erreur si le chargement échoue', () => {
    const { component } = creer('1', (s) => jest.spyOn(s, 'findById').mockReturnValue(erreur()));
    expect(component.errorMessage).toBe('Erreur serveur (500).');
  });

  it("affiche une erreur si l'enregistrement échoue", () => {
    const { component, navigate } = creer(undefined, (s) =>
      jest.spyOn(s, 'create').mockReturnValue(erreur()),
    );
    component.studentForm.setValue(SAISIE);
    component.onSubmit();

    expect(component.errorMessage).toBe('Erreur serveur (500).');
    expect(navigate).not.toHaveBeenCalled();
  });
});
