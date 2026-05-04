import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="login-panel">
      <h2>Ingreso tareaaaaaaaaaa</h2>
      <form (ngSubmit)="submit()">
        <label>Email</label>
        <input [(ngModel)]="email" name="email" type="email" required />
        <label>Contraseña</label>
        <input [(ngModel)]="password" name="password" type="password" required />
        <button type="submit">Entrar</button>
      </form>
      <p *ngIf="error()" class="error">{{ error() }}</p>
    </section>
  `,
  styles: [
    `
      .login-panel { max-width: 360px; margin: 80px auto; padding: 24px; border: 1px solid #ddd; border-radius: 8px; }
      input { width: 100%; padding: 8px; margin: 8px 0; }
      button { width: 100%; padding: 10px; }
      .error { color: red; }
    `,
  ],
})
export class LoginComponent {
  email = '';
  password = '';
  error = signal('');

  constructor(private auth: AuthService, private router: Router) {}

  submit() {
    this.auth.login(this.email, this.password).subscribe({
      next: () => {
        this.auth.checkSession();
        this.router.navigate(['/']);
      },
      error: () => {
        this.error.set('esta mal el email o la contraseña');
      },
    });
  }
}
