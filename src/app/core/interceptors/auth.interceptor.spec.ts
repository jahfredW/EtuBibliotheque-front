import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../service/auth.service';
import { AuthMockService } from '../service/auth-mock.service';

describe('authInterceptor', () => {
  let auth: AuthMockService;
  let client: HttpClient;
  let http: HttpTestingController;
  let navigate: jest.SpyInstance;

  beforeEach(() => {
    auth = new AuthMockService();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: AuthService, useValue: auth },
      ],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
    navigate = jest.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  it("ajoute le token à l'API protégée", () => {
    client.get('/api/student').subscribe();
    const req = http.expectOne('/api/student');
    expect(req.request.headers.get('Authorization')).toBe('Bearer faux-token');
    req.flush([]);
  });

  // Le token ne doit partir ni vers les routes publiques ni vers un autre site
  it.each(['/api/login', '/api/register', 'https://exemple.test/data'])(
    "n'ajoute pas le token à %s",
    (url) => {
      client.get(url).subscribe();
      const req = http.expectOne(url);
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush(null);
    },
  );

  it('déconnecte et redirige sur une réponse 401', () => {
    client.get('/api/student').subscribe({ error: () => {} });
    http.expectOne('/api/student').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(auth.loggedIn).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it('reste connecté sur une autre erreur', () => {
    client.get('/api/student').subscribe({ error: () => {} });
    http.expectOne('/api/student').flush(null, { status: 500, statusText: 'Erreur' });

    expect(auth.loggedIn).toBe(true);
    expect(navigate).not.toHaveBeenCalled();
  });
});
