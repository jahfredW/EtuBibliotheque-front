import { Observable, of } from 'rxjs';
import { Student } from '../models/Student';

const ADA: Student = { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' };

// Double de StudentService pour les tests
export class StudentMockService {
  findAll(): Observable<Student[]> {
    return of([ADA]);
  }

  findById(id: number): Observable<Student> {
    return of(ADA);
  }

  create(student: Student): Observable<Student> {
    return of({ ...student, id: 2 });
  }

  update(id: number, student: Student): Observable<Student> {
    return of({ ...student, id });
  }

  delete(id: number): Observable<void> {
    return of(undefined);
  }
}
