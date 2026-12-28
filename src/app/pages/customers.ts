import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Card, Column, DataTable, MultiSelect } from 'shop-ui';
import { Customer } from '../core/models';
import { ShopApi } from '../core/shop-api';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

@Component({
  selector: 'app-customers',
  imports: [Card, DataTable, MultiSelect],
  template: `
    <header class="head">
      <h1>Customers</h1>
      <ui-multi-select label="Country" [options]="countries()" [(chosen)]="chosen" />
    </header>
    <ui-card><ui-data-table [rows]="visible()" [columns]="columns" /></ui-card>
  `,
})
export class Customers {
  private readonly customers = toSignal(inject(ShopApi).customers(), { initialValue: [] });

  protected readonly chosen = signal<string[]>([]);
  protected readonly countries = computed(() =>
    [...new Set(this.customers().map((c) => c.country))].sort(),
  );
  protected readonly visible = computed(() =>
    this.customers().filter((c) => !this.chosen().length || this.chosen().includes(c.country)),
  );
  protected readonly columns: Column<Customer>[] = [
    { key: 'name', title: 'Name', value: (c) => c.name },
    { key: 'email', title: 'Email', value: (c) => c.email },
    { key: 'country', title: 'Country', value: (c) => c.country },
    { key: 'orders', title: 'Orders', value: (c) => c.orders },
    { key: 'spent', title: 'Spent', value: (c) => c.spent, text: (c) => money.format(c.spent) },
  ];
}
