import { CurrencyPipe, DecimalPipe, NgOptimizedImage } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Card, DataTable, Stat } from 'shop-ui';
import { ShopApi } from '../core/shop-api';
import { orderColumns } from './order-columns';
import { SalesChart } from './sales-chart';

@Component({
  selector: 'app-dashboard',
  imports: [
    Card,
    CurrencyPipe,
    DataTable,
    DecimalPipe,
    NgOptimizedImage,
    RouterLink,
    SalesChart,
    Stat,
  ],
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly api = inject(ShopApi);
  private readonly orders = toSignal(this.api.orders(), { initialValue: [] });

  protected readonly orderColumns = orderColumns;
  protected readonly bestSellers = toSignal(this.api.bestSellers(), { initialValue: [] });
  protected readonly latestOrders = computed(() => this.orders().slice(0, 6));
  protected readonly numbers = [
    { label: 'Sales this month', value: '$68,420', change: 8.4 },
    { label: 'Orders', value: '734', change: 5.1 },
    { label: 'Products', value: '5,000', change: 0 },
    { label: 'New customers', value: '118', change: 3.2 },
  ];
}
