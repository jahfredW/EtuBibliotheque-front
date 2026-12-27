import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { StudentListComponent } from './student-list.component';
import { StudentService } from '../../core/service/student.service';
import { StudentMockService } from '../../core/service/student-mock.service';

const erreur = () => throwError(() => new HttpErrorResponse({ status: 500 }));

describe('StudentListComponent', () => {
  let fixture: ComponentFixture<StudentListComponent>;
  let component: StudentListComponent;
  let service: StudentService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentListComponent],
      providers: [provideRouter([]), { provide: StudentService, useClass: StudentMockService }],
    }).compileComponents();

    service = TestBed.inject(StudentService);
    fixture = TestBed.createComponent(StudentListComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => jest.restoreAllMocks());

  const texte = () => fixture.nativeElement.textContent as string;

  it('affiche la liste des étudiants', () => {
    fixture.detectChanges();
    expect(texte()).toContain('Lovelace');
  });

  it('signale une liste vide', () => {
    jest.spyOn(service, 'findAll').mockReturnValue(of([]));
    fixture.detectChanges();
    expect(texte()).toContain('Aucun étudiant enregistré.');
  });

  it('affiche une erreur de chargement', () => {
    jest.spyOn(service, 'findAll').mockReturnValue(erreur());
    fixture.detectChanges();
    expect(texte()).toContain('Erreur serveur (500).');
  });

  it('supprime après confirmation au clic', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    const supprimer = jest.spyOn(service, 'delete');
    fixture.detectChanges();

    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();

    expect(supprimer).toHaveBeenCalledWith(1);
    expect(texte()).toContain('Étudiant supprimé.');
  });

  it('ne supprime rien si on annule', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(false);
    const supprimer = jest.spyOn(service, 'delete');
    fixture.detectChanges();

    component.onDelete(component.students[0]);
    expect(supprimer).not.toHaveBeenCalled();
  });

  it('affiche une erreur si la suppression échoue', () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    jest.spyOn(service, 'delete').mockReturnValue(erreur());
    fixture.detectChanges();

    component.onDelete(component.students[0]);
    expect(component.errorMessage).toBe('Erreur serveur (500).');
  });
});
