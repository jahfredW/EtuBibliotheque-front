import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { StudentDetailComponent } from './pages/student-detail/student-detail.component';
import { StudentFormComponent } from './pages/student-form/student-form.component';
import { StudentListComponent } from './pages/student-list/student-list.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  {
    // Le guard du parent protège toutes les routes enfants
    path: 'students',
    canActivateChild: [authGuard],
    children: [
      { path: '', component: StudentListComponent },
      // 'new' doit précéder ':id', sinon il serait lu comme un identifiant
      { path: 'new', component: StudentFormComponent },
      { path: ':id', component: StudentDetailComponent },
      { path: ':id/edit', component: StudentFormComponent },
    ],
  },
  // attrappe toute route inconnue et renvoie à l'accueil
  { path: '**', redirectTo: '' },
];
