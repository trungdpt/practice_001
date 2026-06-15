import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'json',
    loadComponent: () =>
      import('./json-viewer/json-viewer.component').then(
        (m) => m.JsonViewerComponent,
      ),
  },
  { path: '**', redirectTo: '' },
];
