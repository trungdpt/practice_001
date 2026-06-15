import { Routes } from '@angular/router';

export const roleRoutes: Routes = [
  { path: '', loadComponent: () => import('./role-list').then(m => m.RoleList) },
];
