import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./app').then(m => m.App),
  },
  { path: '**', redirectTo: '' },
];
