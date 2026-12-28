import { Routes } from '@angular/router';
import { Audit } from './pages/audit';
import { Customers } from './pages/customers';
import { Dashboard } from './pages/dashboard';
import { Lab } from './pages/lab';
import { Orders } from './pages/orders';
import { ProductDetail } from './pages/product-detail';
import { Products } from './pages/products';
import { Reports } from './pages/reports';
import { Settings } from './pages/settings';
import { UiKit } from './pages/ui-kit';
import { Users } from './pages/users';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'products', component: Products },
  { path: 'products/:id', component: ProductDetail },
  { path: 'orders', component: Orders },
  { path: 'customers', component: Customers },
  { path: 'reports', component: Reports },
  { path: 'users', component: Users },
  { path: 'audit', component: Audit },
  { path: 'settings', component: Settings },
  { path: 'ui-kit', component: UiKit },
  { path: 'lab', component: Lab },
];
