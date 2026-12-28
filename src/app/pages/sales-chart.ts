import { Component, effect, ElementRef, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import Chart from 'chart.js/auto';
import { ShopApi } from '../core/shop-api';

@Component({
  selector: 'app-sales-chart',
  styles: `
    :host {
      display: block;
      height: 380px;
    }
    div {
      height: 100%;
    }
  `,
  template: `
    <div class="card">
      <canvas #canvas role="img" aria-label="Sales and orders for each month of this year"></canvas>
    </div>
  `,
})
export class SalesChart {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly sales = toSignal(inject(ShopApi).sales(), { initialValue: [] });

  constructor() {
    effect((onCleanup) => {
      const months = this.sales();
      if (!months.length) return;
      const chart = new Chart(this.canvas().nativeElement, {
        data: {
          labels: months.map((m) => m.month),
          datasets: [
            {
              type: 'bar',
              label: 'Sales ($)',
              data: months.map((m) => m.sales),
              backgroundColor: '#0e7490',
              yAxisID: 'y',
            },
            {
              type: 'line',
              label: 'Orders',
              data: months.map((m) => m.orders),
              borderColor: '#d97706',
              backgroundColor: '#d97706',
              yAxisID: 'orders',
            },
          ],
        },
        options: {
          maintainAspectRatio: false,
          scales: {
            y: { beginAtZero: true },
            orders: { position: 'right', beginAtZero: true, grid: { display: false } },
          },
        },
      });
      onCleanup(() => chart.destroy());
    });
  }
}
