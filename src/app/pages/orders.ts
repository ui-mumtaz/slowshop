import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { Card, DataTable, Dialog, Notifier, Tabs } from 'shop-ui';
import { Order } from '../core/models';
import { ShopApi } from '../core/shop-api';
import { orderColumns } from './order-columns';

const STATUSES = ['Paid', 'Packed', 'Sent', 'Delivered', 'Cancelled'];

@Component({
  selector: 'app-orders',
  imports: [Card, DataTable, Dialog, Tabs],
  template: `
    <header class="head"><h1>Orders</h1></header>
    <ui-card>
      <ui-tabs [tabs]="tabs()" [(active)]="status" />
      <ui-data-table
        [rows]="visible()"
        [columns]="columns"
        action="Cancel order"
        (picked)="ask($event)"
      />
    </ui-card>
    <ui-dialog
      [title]="'Cancel order ' + (picked()?.id ?? '')"
      confirmText="Cancel this order"
      [reason]="true"
      (confirmed)="cancel($event)"
    >
      <p>The customer gets their money back. The reason goes to the audit log.</p>
    </ui-dialog>
  `,
})
export class Orders {
  private readonly api = inject(ShopApi);
  private readonly notifier = inject(Notifier);
  private readonly dialog = viewChild.required(Dialog);
  private readonly orders = signal<Order[]>([]);

  protected readonly columns = orderColumns;
  protected readonly status = signal('all');
  protected readonly picked = signal<Order | undefined>(undefined);
  protected readonly tabs = computed(() => [
    { id: 'all', label: 'All', count: this.orders().length },
    ...STATUSES.map((s) => ({
      id: s,
      label: s,
      count: this.orders().filter((o) => o.status === s).length,
    })),
  ]);
  protected readonly visible = computed(() =>
    this.status() === 'all'
      ? this.orders()
      : this.orders().filter((o) => o.status === this.status()),
  );

  constructor() {
    this.api.orders().subscribe((orders) => this.orders.set(orders));
  }

  protected ask(order: Order) {
    if (order.status === 'Cancelled')
      return this.notifier.show(`Order ${order.id} is already cancelled.`);
    this.picked.set(order);
    this.dialog().open();
  }

  protected cancel(reason: string) {
    this.api.changeOrder(this.picked()!.id, 'Cancelled', reason).subscribe((changed) => {
      this.orders.update((all) => all.map((o) => (o.id === changed.id ? changed : o)));
      this.notifier.show(`Order ${changed.id} is cancelled.`);
    });
  }
}
