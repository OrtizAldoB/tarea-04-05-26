import { Route } from '@angular/router';
import { LoginComponent } from './pages/login.component';
import { DashboardComponent } from './pages/dashboard.component';
import { UsersComponent } from './pages/users.component';
import { CompaniesComponent } from './pages/companies.component';
import { TramitesComponent } from './pages/tramites.component';
import { PaymentsComponent } from './pages/payments.component';
import { authGuard } from './core/auth.guard';

export const appRoutes: Route[] = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: '', component: DashboardComponent },
      { path: 'usuarios', component: UsersComponent },
      { path: 'empresas', component: CompaniesComponent },
      { path: 'tramites', component: TramitesComponent },
      { path: 'pagos', component: PaymentsComponent },
    ],
  },
  { path: '**', redirectTo: '' },
];
