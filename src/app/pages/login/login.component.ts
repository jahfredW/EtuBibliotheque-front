import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MaterialModule } from '../../shared/material.module';
import { UserService } from '../../core/service/user.service';
import { Login } from '../../core/models/Login';
import { LoginResponse } from '../../core/models/LoginResponse';
import { AuthService } from '../../core/service/auth.service';
import { notBlank } from '../../core/utils/validators';

@Component({
  selector: 'app-login',
  imports: [CommonModule, MaterialModule, RouterLink],
  templateUrl: './login.component.html',
  standalone: true,
  styleUrl: './login.component.css',
})
export class LoginComponent implements OnInit {
  private userService = inject(UserService);
  private formBuilder = inject(FormBuilder);
  private destroyRef = inject(DestroyRef);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm: FormGroup = new FormGroup({});
  submitted = false;

  // Les trois états demandés pour chaque écran : chargement, erreur, succès
  loading = false;
  errorMessage = '';
  success = false;

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      login: ['', notBlank],
      password: ['', Validators.required],
    });
  }

  get form() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    if (this.loginForm.invalid) {
      return;
    }

    const credentials: Login = {
      login: this.loginForm.get('login')?.value,
      password: this.loginForm.get('password')?.value,
    };

    this.loading = true;
    this.userService
      .login(credentials)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response: LoginResponse) => {
          this.loading = false;
          this.success = true;
          // Le token sera ajouté aux requêtes par l'intercepteur HTTP
          this.authService.saveToken(response.token);
          this.router.navigate(['/students']);
        },
        error: (err: HttpErrorResponse) => {
          this.loading = false;
          this.errorMessage =
            err.status === 401
              ? 'Identifiant ou mot de passe incorrect.'
              : 'Connexion impossible : ' +
                (err.error?.message ?? 'erreur serveur.');
        },
      });
  }
}
