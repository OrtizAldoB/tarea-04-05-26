import { Component, signal, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../core/api.service';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="dashboard-container">
      <h2>Dashboard</h2>
      
      <div *ngIf="summary()" class="tiles">
        <div class="tile">
          <div class="tile-number">{{ summary().companies }}</div>
          <div class="tile-label">Empresas</div>
        </div>
        <div class="tile">
          <div class="tile-number">{{ summary().tramites }}</div>
          <div class="tile-label">Trámites</div>
        </div>
        <div class="tile">
          <div class="tile-number">{{ summary().payments }}</div>
          <div class="tile-label">Pagos</div>
        </div>
        <div class="tile highlight">
          <div class="tile-number">{{ summary().collected | currency:'USD':'symbol':'1.0-0' }}</div>
          <div class="tile-label">Recaudado</div>
        </div>
      </div>






      <div class="charts-grid">
        <div class="chart-container">
          <h3>Trámites por Estado</h3>
          <canvas #chartByState></canvas>
        </div>
        
        <div class="chart-container">
          <h3>Pagos por Fecha</h3>
          <canvas #chartPayments></canvas>
        </div>
      </div>
    </section>
  `,
  styles: [
    `
      .dashboard-container { padding: 20px; }
      .tiles { 
        display: grid; 
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
        gap: 16px; 
        margin-top: 20px;
        margin-bottom: 40px;
      }
      .tile { 
        padding: 20px; 
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
        border-radius: 8px; 
        color: white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        text-align: center;
      }
      .tile.highlight {
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      }
      .tile-number { 
        font-size: 32px; 
        font-weight: bold; 
        margin-bottom: 8px;
      }
      .tile-label { 
        font-size: 14px; 
        opacity: 0.9;
      }
      
      .charts-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
        gap: 24px;
        margin-top: 30px;
      }
      .chart-container {
        background: white;
        padding: 20px;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        position: relative;
        height: 300px;
      }
      .chart-container h3 {
        margin-top: 0;
        color: #333;
        font-size: 16px;
        margin-bottom: 16px;
      }
      canvas { 
        max-height: 250px;
        width: 100% !important;
      }
    `,
  ],
})
export class DashboardComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartByState') chartByState!: ElementRef;
  @ViewChild('chartPayments') chartPayments!: ElementRef;
  
  summary = signal<any>(null);
  private charts: Map<string, Chart> = new Map();

  constructor(private api: ApiService) {
    this.loadData();
  }
// ciclo de vida de renderizacion del template
  ngAfterViewInit() {
    this.api.get('/dashboard/charts').subscribe((res) => {
      if (res) {
        this.setupCharts(res);
      }
    });
  }

  ngOnDestroy() {
    this.charts.forEach(chart => chart.destroy());
  }

  loadData() {
    this.api.get('/dashboard/summary').subscribe((res) => this.summary.set(res));
  }
//  GRAFICAs creadasa
  setupCharts(data: any) {
    if (data.byState && data.byState.length > 0) {
      try {
        const ctx = this.chartByState.nativeElement.getContext('2d');
        if (ctx && this.charts.get('byState')) {
          this.charts.get('byState')!.destroy();
        }
        
        const config: ChartConfiguration = {
          type: 'pie',
          data: {
            labels: data.byState.map((item: any) => item.estado || 'Sin estado'),
            datasets: [
              {
                data: data.byState.map((item: any) => item.count || 0),
                backgroundColor: [
                  '#667eea', '#764ba2', '#f093fb', '#f5576c', 
                  '#4facfe', '#00f2fe', '#43e97b', '#fa709a',
                  '#feca57', '#ff9ff3', '#54a0ff', '#48dbfb'
                ],
                borderColor: '#fff',
                borderWidth: 2,
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { position: 'bottom' }
            }
          }
        };
        
        const chart = new Chart(ctx, config);
        this.charts.set('byState', chart);
      } catch (e) {
        console.error('Error creating chart byState:', e);
      }
    }

    // Pagos por Fecha
    if (data.paymentsOverTime && data.paymentsOverTime.length > 0) {
      try {
        const ctx = this.chartPayments.nativeElement.getContext('2d');
        if (ctx && this.charts.get('payments')) {
          this.charts.get('payments')!.destroy();
        }
        
        const sortedPayments = [...data.paymentsOverTime].sort((a: any, b: any) => 
          new Date(a.date).getTime() - new Date(b.date).getTime()
        );
        
        const config: ChartConfiguration = {
          type: 'line',
          data: {
            labels: sortedPayments.map((item: any) => item.date || 'Sin fecha'),
            datasets: [
              {
                label: 'Monto de pagos',
                data: sortedPayments.map((item: any) => item.total || 0),
                borderColor: '#f5576c',
                backgroundColor: 'rgba(245, 87, 108, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#f5576c',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: true }
            },
            scales: {
              y: { 
                beginAtZero: true,
                ticks: { callback: (value) => '$' + value }
              }
            }
          }
        };
        
        const chart = new Chart(ctx, config);
        this.charts.set('payments', chart);
      } catch (e) {
        console.error('Error creating chart payments:', e);
      }
    }
  }
}
