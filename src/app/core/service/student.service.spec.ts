import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { StudentService } from './student.service';

const ADA = { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' };

describe('StudentService', () => {
  let service: StudentService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(StudentService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  // Une ligne par opération CRUD : verbe et adresse attendus
  it.each([
    ['liste', () => service.findAll(), 'GET', '/api/student'],
    ['lit', () => service.findById(1), 'GET', '/api/student/1'],
    ['crée', () => service.create(ADA), 'POST', '/api/student'],
    ['modifie', () => service.update(1, ADA), 'PUT', '/api/student/1'],
    ['supprime', () => service.delete(1), 'DELETE', '/api/student/1'],
  ])('%s les étudiants avec la bonne requête', (_nom, appel, methode, url) => {
    (appel() as import('rxjs').Observable<unknown>).subscribe();

    const req = http.expectOne(url);
    expect(req.request.method).toBe(methode);
    req.flush(null);
  });
});
