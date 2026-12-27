import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { throwError } from 'rxjs';
import { StudentDetailComponent } from './student-detail.component';
import { StudentService } from '../../core/service/student.service';
import { StudentMockService } from '../../core/service/student-mock.service';

describe('StudentDetailComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentDetailComponent],
      providers: [
        provideRouter([]),
        { provide: StudentService, useClass: StudentMockService },
        // Simule l'adresse /students/1
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: '1' }) } } },
      ],
    }).compileComponents();
  });

  it("charge et affiche l'étudiant de l'adresse", () => {
    const findById = jest.spyOn(TestBed.inject(StudentService), 'findById');
    const fixture = TestBed.createComponent(StudentDetailComponent);
    fixture.detectChanges();

    expect(findById).toHaveBeenCalledWith(1);
    expect(fixture.nativeElement.textContent).toContain('ada@example.com');
  });

  it("affiche une erreur si l'étudiant est introuvable", () => {
    jest.spyOn(TestBed.inject(StudentService), 'findById').mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 404, error: { message: 'Étudiant introuvable' } })),
    );
    const fixture = TestBed.createComponent(StudentDetailComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Étudiant introuvable');
  });
});
