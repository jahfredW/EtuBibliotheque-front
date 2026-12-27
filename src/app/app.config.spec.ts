import { appConfig } from './app.config';
import { routes } from './app.routes';
import { authGuard } from './core/guards/auth.guard';

describe('Configuration de l\'application', () => {
  it('protège les écrans étudiants avec le guard', () => {
    const students = routes.find((route) => route.path === 'students');
    expect(students?.canActivateChild).toContain(authGuard);
  });

  it('déclare ses fournisseurs', () => {
    expect(appConfig.providers.length).toBeGreaterThan(0);
  });
});
