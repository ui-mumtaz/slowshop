import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Card, Column, DataTable, Notifier, Tabs } from 'shop-ui';
import { User } from '../core/models';
import { ShopApi } from '../core/shop-api';

const ROLES = ['Owner', 'Manager', 'Stock', 'Support'];

@Component({
  selector: 'app-users',
  imports: [Card, DataTable, Tabs],
  template: `
    <header class="head"><h1>Users and roles</h1></header>
    <ui-card>
      <ui-tabs [tabs]="tabs" [(active)]="tab" />
      @if (tab() === 'users') {
        <ui-data-table [rows]="users()" [columns]="columns" />
      } @else {
        <table>
          <thead>
            <tr>
              <th>Permission</th>
              @for (role of roles; track role) {
                <th>{{ role }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (permission of permissions(); track permission.name) {
              <tr>
                <td>{{ permission.name }}</td>
                @for (role of roles; track role) {
                  <td>
                    <input
                      type="checkbox"
                      [attr.aria-label]="permission.name + ' for ' + role"
                      [checked]="permission.roles.includes(role)"
                      [disabled]="role === 'Owner'"
                      (change)="toggle(permission.name, role)"
                    />
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
        <p>
          <button class="button primary" (click)="notifier.show('Permissions saved in this demo.')">
            Save
          </button>
        </p>
      }
    </ui-card>
  `,
})
export class Users {
  protected readonly notifier = inject(Notifier);
  protected readonly users = toSignal(inject(ShopApi).users(), { initialValue: [] });
  protected readonly roles = ROLES;
  protected readonly tab = signal('users');
  protected readonly tabs = [
    { id: 'users', label: 'Users' },
    { id: 'roles', label: 'Roles and permissions' },
  ];
  protected readonly permissions = signal([
    { name: 'See reports', roles: ['Owner', 'Manager'] },
    { name: 'Change prices', roles: ['Owner', 'Manager'] },
    { name: 'Change stock', roles: ['Owner', 'Manager', 'Stock'] },
    { name: 'Cancel orders', roles: ['Owner', 'Manager', 'Support'] },
    { name: 'Add users', roles: ['Owner'] },
  ]);
  protected readonly columns: Column<User>[] = [
    { key: 'name', title: 'Name', value: (u) => u.name },
    { key: 'email', title: 'Email', value: (u) => u.email },
    { key: 'role', title: 'Role', value: (u) => u.role },
    { key: 'lastLogin', title: 'Last login', value: (u) => u.lastLogin },
    {
      key: 'active',
      title: 'State',
      value: (u) => (u.active ? 'Active' : 'Blocked'),
      tone: (u) => (u.active ? 'good' : 'bad'),
    },
  ];

  protected toggle(name: string, role: string) {
    this.permissions.update((all) =>
      all.map((p) =>
        p.name !== name
          ? p
          : {
              ...p,
              roles: p.roles.includes(role)
                ? p.roles.filter((r) => r !== role)
                : [...p.roles, role],
            },
      ),
    );
  }
}
