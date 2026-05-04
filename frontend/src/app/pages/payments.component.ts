import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section>
      <h2>Pagos</h2>
      <div *ngIf="error()" class="error-message">{{ error() }}</div>
      <form (ngSubmit)="create()" class="form-row">
        <select [(ngModel)]="payment.tramiteId" name="tramiteId" required>
          <option value="" disabled>Trámite</option>
          <option *ngFor="let tramite of tramites()" [value]="tramite._id || tramite.id">
            {{ tramite.company?.name || 'N/A' }} - {{ tramite.estado }}
          </option>
        </select>
        <input [(ngModel)]="payment.amount" name="amount" type="number" placeholder="Monto" min="0" required />
        <input [(ngModel)]="payment.date" name="date" type="date" required />
        <input [(ngModel)]="payment.description" name="description" placeholder="Descripción" />
        <button type="submit" [disabled]="!isFormValid()">Registrar pago</button>
      </form>
      <table *ngIf="payments().length">
        <thead>
          <tr><th>Trámite</th><th>Monto</th><th>Fecha</th><th>Descripción</th></tr>
        </thead>
        <tbody>
          <tr *ngFor="let item of payments()">
            <td>{{ item.tramite?.company?.name || 'N/A' }}</td>
            <td>{{ item.amount | currency:'USD' }}</td>
            <td>{{ item.date }}</td>
            <td>{{ item.description || '-' }}</td>
          </tr>
        </tbody>
      </table>
      <div *ngIf="!payments().length" class="empty-message">No hay pagos registrados</div>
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
export class PaymentsComponent {
  payments = signal<any[]>([]);
  tramites = signal<any[]>([]);
  error = signal<string>('');
  payment = { tramiteId: '', amount: 0, date: '', description: '' };

  constructor(private api: ApiService) {
    this.load();
  }

  load() {
    this.api.get<any[]>('/payments').subscribe({
      next: (data) => {
        this.payments.set(data || []);
        this.error.set('');
      },
      error: (err) => {
        console.error('Error cargando pagos:', err);
        this.error.set('Error al cargar pagos. Verifique sus permisos.');
      }
    });
    this.api.get<any[]>('/tramites').subscribe({
      next: (data) => this.tramites.set(data || []),
      error: (err) => console.error('Error cargando trámites:', err)
    });
  }

  isFormValid(): boolean {
    return !!this.payment.tramiteId && this.payment.amount > 0 && !!this.payment.date;
  }

  create() {
    if (!this.isFormValid()) {
      this.error.set('Por favor complete los campos requeridos');
      return;
    }

    this.api.post('/payments', this.payment).subscribe({
      next: () => {
        this.payment = { tramiteId: '', amount: 0, date: '', description: '' };
        this.error.set('');
        this.load();
      },
      error: (err) => {
        console.error('Error creando pago:', err);
        this.error.set(err.error?.message || 'Error al registrar pago');
      }
    });
  }
}
