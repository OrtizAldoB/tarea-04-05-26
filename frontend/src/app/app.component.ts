import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from './core/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="app-shell">
      <header>
        <h1>tarea funcional 1111111111111</h1>
        <nav *ngIf="auth.loggedIn()">
          <a routerLink="/">Dashboard</a>
          <a routerLink="/usuarios">Usuarios</a>
          <a routerLink="/empresas">Empresas</a>
          <a routerLink="/tramites">Trámites</a>
          <a routerLink="/pagos">Pagos</a>
          <button (click)="logout()">Salir</button>
        </nav>
      </header>
      <main>
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [
    `
      .app-shell { font-family: Arial, sans-serif; margin: 0 auto; max-width: 1080px; padding: 20px; }
      header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
      nav a { margin-right: 16px; text-decoration: none; color: #1976d2; }
      button { padding: 6px 12px; }
    `,
  ],
})
export class AppComponent {
  auth = inject(AuthService);

  logout() {
    this.auth.logout();
  }
}
