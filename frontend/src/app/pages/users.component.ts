import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section>
      <h2>Usuarios</h2>
      <form (ngSubmit)="create()" class="form-row">
        <input [(ngModel)]="newUser.email" name="email" placeholder="Email" required />
        <input [(ngModel)]="newUser.name" name="name" placeholder="Nombre" required />
        <input [(ngModel)]="newUser.password" name="password" type="password" placeholder="Contraseña" required />
        <select [(ngModel)]="newUser.role" name="role">
          <option value="operator">Operador</option>
          <option value="manager">Gerente</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit">Crear</button>
      </form>
      <table *ngIf="users().length">
        <thead><tr><th>Nombre</th><th>Email</th><th>Rol</th></tr></thead>
        <tbody>
          <tr *ngFor="let user of users()">
            <td>{{ user.name }}</td>
            <td>{{ user.email }}</td>
            <td>{{ user.role }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  `,
  styles: [
    `
      .form-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
      input, select { padding: 8px; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #ddd; padding: 8px; }
    `,
  ],
})
export class UsersComponent {
  users = signal<any[]>([]);
  newUser = {
    email: '',
    name: '',
    password: '',
    role: 'operator',
  };

  constructor(private api: ApiService) {
    this.load();
  }

  load() {
    this.api.get<any[]>('/users').subscribe((data) => this.users.set(data));
  }

  create() {
    this.api.post('/users', this.newUser).subscribe(() => {
      this.newUser = { email: '', name: '', password: '', role: 'operator' };
      this.load();
    });
  }
}
