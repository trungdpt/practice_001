import { Routes } from '@angular/router';

export const userRoutes: Routes = [
  { path: '', loadComponent: () => import('./user-list').then(m => m.UserList) },
  { path: 'new', loadComponent: () => import('./user-form').then(m => m.UserForm) },
  { path: ':id', loadComponent: () => import('./user-form').then(m => m.UserForm) },
];
