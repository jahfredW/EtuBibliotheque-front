import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
  });

  // Aucune requête inattendue ne doit rester en attente
  afterEach(() => http.verify());

  it("envoie l'inscription en POST sur /api/register", () => {
    const user = { firstName: 'Ada', lastName: 'Lovelace', login: 'ada', password: 'secret' };
    service.register(user).subscribe();

    const req = http.expectOne('/api/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(user);
    req.flush(null);
  });

  it('envoie les identifiants en POST et reçoit le token', () => {
    let token = '';
    service.login({ login: 'ada', password: 'secret' }).subscribe((r) => (token = r.token));

    const req = http.expectOne('/api/login');
    expect(req.request.method).toBe('POST');
    req.flush({ token: 'jwt' });

    expect(token).toBe('jwt');
  });
});
