import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard';

export const routes: Routes = [
  // The first page stays in the first bundle. A lazy first page needs one more trip to the server.
  { path: '', component: Dashboard },
  { path: 'products', loadComponent: () => import('./pages/products').then((m) => m.Products) },
  {
    path: 'products/:id',
    loadComponent: () => import('./pages/product-detail').then((m) => m.ProductDetail),
  },
  { path: 'orders', loadComponent: () => import('./pages/orders').then((m) => m.Orders) },
  { path: 'customers', loadComponent: () => import('./pages/customers').then((m) => m.Customers) },
  { path: 'reports', loadComponent: () => import('./pages/reports').then((m) => m.Reports) },
  { path: 'users', loadComponent: () => import('./pages/users').then((m) => m.Users) },
  { path: 'audit', loadComponent: () => import('./pages/audit').then((m) => m.Audit) },
  { path: 'settings', loadComponent: () => import('./pages/settings').then((m) => m.Settings) },
  { path: 'ui-kit', loadComponent: () => import('./pages/ui-kit').then((m) => m.UiKit) },
  { path: 'guide', loadComponent: () => import('./pages/guide/guide').then((m) => m.Guide) },
  { path: 'lab', loadComponent: () => import('./pages/lab').then((m) => m.Lab) },
];
