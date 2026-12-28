import { Component, inject } from '@angular/core';
import { ReferenceCache } from '../core/reference-cache';
import { Card, Field, Form, Notifier } from 'shop-ui';

@Component({
  selector: 'app-settings',
  imports: [Card, Form],
  template: `
    <header class="head"><h1>Settings</h1></header>
    <div class="stack">
      <ui-card title="Shop"><ui-form [fields]="shop" (saved)="save('Shop settings')" /></ui-card>
      <ui-card title="Messages"
        ><ui-form [fields]="messages" (saved)="save('Message settings')"
      /></ui-card>
      <ui-card title="Saved data">
        <p>Suppliers and categories stay in memory for five minutes.</p>
        <button class="button" (click)="clearCache()">Load them again</button>
      </ui-card>
    </div>
  `,
})
export class Settings {
  private readonly notifier = inject(Notifier);
  private readonly cache = inject(ReferenceCache);

  protected readonly shop: Field[] = [
    { key: 'name', label: 'Shop name', type: 'text', value: 'SlowShop', required: true },
    {
      key: 'email',
      label: 'Contact email',
      type: 'email',
      value: 'hello@slowshop.example',
      required: true,
    },
    {
      key: 'currency',
      label: 'Currency',
      type: 'select',
      value: 'USD',
      options: ['USD', 'EUR', 'INR'],
    },
    { key: 'lowStock', label: 'Low stock warning', type: 'number', value: 10, min: 0 },
  ];
  protected readonly messages: Field[] = [
    { key: 'newOrder', label: 'Send an email for each new order', type: 'checkbox', value: true },
    { key: 'lowStock', label: 'Send an email when stock is low', type: 'checkbox', value: false },
  ];

  protected clearCache() {
    this.cache.clear();
    this.notifier.show('Suppliers and categories load again at the next visit.');
  }

  protected save(what: string) {
    this.notifier.show(`${what} saved in this demo.`);
  }
}
