import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-companies',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section>
      <h2>Empresas</h2>
      <form (ngSubmit)="create()" class="form-row">
        <input [(ngModel)]="company.name" name="name" placeholder="Nombre" required />
        <input [(ngModel)]="company.taxId" name="taxId" placeholder="numero de la empresa" required />
        <input [(ngModel)]="company.address" name="address" placeholder="Dirección" />
        <button type="submit">Crear</button>
      </form>
      <table *ngIf="companies().length">
        <thead><tr><th>Nombre</th><th>numeor de la empresa</th><th>Dirección</th></tr></thead>
        <tbody>
          <tr *ngFor="let item of companies()">
            <td>{{ item.name }}</td>
            <td>{{ item.taxId }}</td>
            <td>{{ item.address }}</td>
          </tr>
        </tbody>
      </table>
    </section>
  `,
  styles: [
    `
      .form-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
      input { padding: 8px; }
      button { padding: 8px 12px; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #ddd; padding: 8px; }
    `,
  ],
})
export class CompaniesComponent {
  companies = signal<any[]>([]);
  company = { name: '', taxId: '', address: '' };

  constructor(private api: ApiService) {
    this.load();
  }

  load() {
    this.api.get<any[]>('/companies').subscribe((data) => this.companies.set(data));
  }

  create() {
    this.api.post('/companies', this.company).subscribe(() => {
      this.company = { name: '', taxId: '', address: '' };
      this.load();
    });
  }
}
