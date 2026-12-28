import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Card, Column, DataTable } from 'shop-ui';
import { MonthSales } from '../core/models';
import { ShopApi } from '../core/shop-api';
import { SalesChart } from './sales-chart';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

@Component({
  selector: 'app-reports',
  imports: [Card, DataTable, SalesChart],
  template: `
    <header class="head"><h1>Reports</h1></header>
    <div class="stack">
      <app-sales-chart />
      <ui-card title="Month by month"
        ><ui-data-table [rows]="rows()" [columns]="columns()"
      /></ui-card>
    </div>
  `,
})
export class Reports {
  private readonly sales = toSignal(inject(ShopApi).sales(), { initialValue: [] });
  private readonly total = computed(() => this.sales().reduce((sum, row) => sum + row.sales, 0));

  protected readonly rows = computed(() => this.sales().map((row, i) => ({ ...row, id: i + 1 })));
  protected readonly columns = computed<Column<MonthSales & { id: number }>[]>(() => [
    { key: 'month', title: 'Month', value: (r) => r.id, text: (r) => r.month },
    { key: 'sales', title: 'Sales', value: (r) => r.sales, text: (r) => money.format(r.sales) },
    { key: 'orders', title: 'Orders', value: (r) => r.orders },
    {
      key: 'each',
      title: 'Per order',
      value: (r) => r.sales / r.orders,
      text: (r) => money.format(r.sales / r.orders),
    },
    {
      key: 'part',
      title: 'Part of the year',
      value: (r) => r.sales,
      text: (r) => `${((100 * r.sales) / this.total()).toFixed(1)}%`,
    },
  ]);
}
