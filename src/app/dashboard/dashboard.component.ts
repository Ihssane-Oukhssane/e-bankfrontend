import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { environment } from '../../environments/environment';

import { Chart, registerables } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

Chart.register(...registerables);

interface DashboardStats {
  totalClients: number;
  totalComptes: number;
  comptesEpargne: number;
  comptesCourant: number;
  soldeTotal: number;
  soldeParClient: { [key: string]: number };
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  loading = true;
  errorMessage = '';


  public pieChartData: any = {
    labels: ['Comptes Courants', 'Comptes Épargne'],
    datasets: [{
      data: [0, 0],
      backgroundColor: ['#991B1B', '#6B7280'],
      borderWidth: 2,
      borderColor: '#ffffff'
    }]
  };
  public pieChartType: any = 'pie';
  public pieChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { size: 14 },
          padding: 15
        }
      }
    }
  };


  public barChartData: any = {
    labels: [],
    datasets: [{
      label: 'Solde (MAD)',
      data: [],
      backgroundColor: '#1F2937',
      borderColor: '#1F2937',
      borderWidth: 2,
      borderRadius: 8
    }]
  };
  public barChartType: any = 'bar';
  public barChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value: number) {
            return value.toLocaleString() + ' MAD';
          }
        }
      }
    },
    plugins: {
      legend: {
        display: true,
        position: 'top'
      }
    }
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadDashboardStats();
  }

  loadDashboardStats(): void {
    console.log('📊 Loading dashboard stats...');

    this.http.get<DashboardStats>(`${environment.backendHost}/api/dashboard/stats`)
      .subscribe({
        next: (data) => {
          console.log('✅ Dashboard data received:', data);
          this.stats = data;
          this.updateCharts(data);
          this.loading = false;
        },
        error: (err) => {
          console.error('❌ Erreur chargement dashboard:', err);
          this.errorMessage = 'Erreur lors du chargement des statistiques';
          this.loading = false;
        }
      });
  }

  updateCharts(data: DashboardStats): void {
    console.log('📈 Updating charts with data:', data);


    this.pieChartData.datasets[0].data = [
      data.comptesCourant,
      data.comptesEpargne
    ];


    if (data.soldeParClient) {
      this.barChartData.labels = Object.keys(data.soldeParClient);
      this.barChartData.datasets[0].data = Object.values(data.soldeParClient);
    }
  }
}
