import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Card, Column, DataTable } from 'shop-ui';
import { AuditEntry } from '../core/models';
import { ShopApi } from '../core/shop-api';

@Component({
  selector: 'app-audit',
  imports: [Card, DataTable],
  template: `
    <header class="head"><h1>Audit log</h1></header>
    <ui-card><ui-data-table [rows]="entries()" [columns]="columns" /></ui-card>
  `,
})
export class Audit {
  protected readonly entries = toSignal(inject(ShopApi).audit(), { initialValue: [] });
  protected readonly columns: Column<AuditEntry>[] = [
    { key: 'date', title: 'Date', value: (e) => e.date },
    { key: 'user', title: 'User', value: (e) => e.user },
    { key: 'action', title: 'Action', value: (e) => e.action },
    { key: 'target', title: 'Item', value: (e) => e.target },
  ];
}
