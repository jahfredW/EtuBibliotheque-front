// Double de AuthService pour les tests
export class AuthMockService {
  loggedIn = true;

  getToken(): string | null {
    return this.loggedIn ? 'faux-token' : null;
  }

  saveToken(token: string): void {
    this.loggedIn = true;
  }

  logout(): void {
    this.loggedIn = false;
  }

  isLoggedIn(): boolean {
    return this.loggedIn;
  }
}
