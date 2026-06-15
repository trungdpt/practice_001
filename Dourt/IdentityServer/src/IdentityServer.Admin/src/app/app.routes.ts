import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [authGuard],
  },
  {
    path: 'users',
    loadChildren: () => import('./users/users.routes').then(m => m.userRoutes),
    canActivate: [authGuard],
  },
  {
    path: 'roles',
    loadChildren: () => import('./roles/roles.routes').then(m => m.roleRoutes),
    canActivate: [authGuard],
  },
  {
    path: 'audit-logs',
    loadComponent: () => import('./audit-logs/audit-log-list').then(m => m.AuditLogList),
    canActivate: [authGuard],
  },
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
];
