import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { TramiteState } from '../models/tramite-state.model';

@Component({
  selector: 'app-tramites',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section>
      <h2>Trámites</h2>
      <div *ngIf="error()" class="error-message">{{ error() }}</div>
      <form (ngSubmit)="create()" class="form-row">
        <select [(ngModel)]="tramite.companyId" name="companyId" required>
          <option value="" disabled>Empresa</option>
          <option *ngFor="let company of companies()" [value]="company.id || company._id">{{ company.name }}</option>
        </select>
        <select [(ngModel)]="tramite.estado" name="estado" required>
          <option *ngFor="let state of states" [value]="state">{{ state }}</option>
        </select>
        <input [(ngModel)]="tramite.fecha" name="fecha" type="date" required />
        <input [(ngModel)]="tramite.monto" name="monto" type="number" placeholder="Monto" min="0" required />
        <button type="submit" [disabled]="!isFormValid()">Crear</button>
      </form>
      <table *ngIf="tramites().length">
        <thead>
          <tr><th>ID</th><th>Empresa</th><th>Estado</th><th>Fecha</th><th>Monto</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let item of tramites()">
            <td>{{ item._id || item.id }}</td>
            <td>{{ item.company?.name || 'N/A' }}</td>
            <td>{{ item.estado }}</td>
            <td>{{ item.fecha }}</td>
            <td>{{ item.monto | currency:'USD' }}</td>
          </tr>
        </tbody>
      </table>
      <div *ngIf="!tramites().length" class="empty-message">No hay trámites registrados</div>
    </section>
  `,
  styles: [
    `
      .form-row { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
      select, input { padding: 8px; flex: 1; min-width: 150px; }
      button { padding: 8px 12px; background: #667eea; color: white; border: none; border-radius: 4px; cursor: pointer; }
      button:disabled { opacity: 0.5; cursor: not-allowed; }
      button:hover:not(:disabled) { background: #764ba2; }
      table { width: 100%; border-collapse: collapse; margin-top: 20px; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background: #f4f7fb; }
      .error-message { background: #fee; color: #c00; padding: 10px; border-radius: 4px; margin-bottom: 16px; }
      .empty-message { text-align: center; color: #999; padding: 20px; }
    `,
  ],
})
export class TramitesComponent {
  tramites = signal<any[]>([]);
  companies = signal<any[]>([]);
  states = Object.values(TramiteState);
  error = signal<string>('');
  tramite = { companyId: '', estado: '', fecha: '', monto: 0 };

  constructor(private api: ApiService) {
    this.tramite.estado = this.states[0] || '';
    this.load();
  }

  load() {
    this.api.get<any[]>('/tramites').subscribe({
      next: (data) => {
        this.tramites.set(data || []);
        this.error.set('');
      },
      error: (err) => {
        console.error('Error cargando trámites:', err);
        this.error.set('Error al cargar trámites. Verifique que haya iniciado sesión.');
      }
    });
    this.api.get<any[]>('/companies').subscribe({
      next: (data) => this.companies.set(data || []),
      error: (err) => console.error('Error cargando empresas:', err)
    });
  }

  isFormValid(): boolean {
    return !!this.tramite.companyId && !!this.tramite.estado && !!this.tramite.fecha && this.tramite.monto > 0;
  }

  create() {
    if (!this.isFormValid()) {
      this.error.set('Por favor complete todos los campos');
      return;
    }

    this.api.post('/tramites', this.tramite).subscribe({
      next: () => {
        this.tramite = { companyId: '', estado: this.states[0] || '', fecha: '', monto: 0 };
        this.error.set('');
        this.load();
      },
      error: (err) => {
        console.error('Error creando trámite:', err);
        this.error.set(err.error?.message || 'Error al crear trámite');
      }
    });
  }
}
