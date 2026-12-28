import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Notifications } from 'shop-ui';

@Component({
  selector: 'app-root',
  imports: [Notifications, RouterLink, RouterLinkActive, RouterOutlet],
  styleUrl: './app.css',
  template: `
    <nav aria-label="Main menu">
      <a class="logo" routerLink="/">Slow<b>Shop</b> <small>Admin</small></a>
      @for (group of menu; track group.title) {
        <h2>{{ group.title }}</h2>
        @for (page of group.pages; track page.path) {
          <a
            [routerLink]="page.path"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: page.path === '/' }"
            >{{ page.title }}</a
          >
        }
      }
    </nav>
    <main><router-outlet /></main>
    <ui-notifications />
  `,
})
export class App {
  protected readonly menu = [
    {
      title: 'Shop',
      pages: [
        { path: '/', title: 'Dashboard' },
        { path: '/products', title: 'Products' },
        { path: '/orders', title: 'Orders' },
        { path: '/customers', title: 'Customers' },
        { path: '/reports', title: 'Reports' },
      ],
    },
    {
      title: 'Admin',
      pages: [
        { path: '/users', title: 'Users and roles' },
        { path: '/audit', title: 'Audit log' },
        { path: '/settings', title: 'Settings' },
      ],
    },
    {
      title: 'Developers',
      pages: [
        { path: '/ui-kit', title: 'UI kit' },
        { path: '/lab', title: 'Angular lab' },
        { path: '/guide', title: 'Interview guide' },
      ],
    },
  ];
}
