import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './core/service/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  imports: [RouterOutlet, RouterLink],
  styleUrl: './app.component.css',
})
export class AppComponent {
  authService = inject(AuthService);
  private router = inject(Router);
  title = 'etudiant-frontend';

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
