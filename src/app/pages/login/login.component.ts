import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MaterialModule } from '../../shared/material.module';
import { UserService } from '../../core/service/user.service';
import { Login } from '../../core/models/Login';
import { LoginResponse } from '../../core/models/LoginResponse';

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

  loginForm: FormGroup = new FormGroup({});
  submitted = false;

  // Les trois états demandés pour chaque écran : chargement, erreur, succès
  loading = false;
  errorMessage = '';
  success = false;

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      login: ['', Validators.required],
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
          // Le token sera lu par l'intercepteur HTTP (étape suivante)
          // stockage du token en localstorage
          localStorage.setItem('token', response.token);
          // TODO : rediriger vers la liste des étudiants une fois l'écran créé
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
