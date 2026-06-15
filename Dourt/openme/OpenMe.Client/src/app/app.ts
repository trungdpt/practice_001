import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="sidebar-header">
          <span class="logo">OM</span>
          <span class="app-name">OpenMe</span>
        </div>

        <nav class="nav">
          <a routerLink="/" class="nav-item" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            <span class="icon">&#128196;</span> PDF Converter
          </a>
          <a routerLink="/json" class="nav-item" routerLinkActive="active">
            <span class="icon">&#128196;</span> JSON Viewer
          </a>
          <div class="nav-divider"></div>
          <div class="nav-section">Coming Soon</div>
          <div class="nav-item disabled">
            <span class="icon">&#9881;</span> OCR Scanner
          </div>
          <div class="nav-item disabled">
            <span class="icon">&#128247;</span> Image Editor
          </div>
        </nav>

        <div class="sidebar-footer">
          @if (auth.isAuthenticated()) {
            <div class="user-info">
              <span class="user-email">{{ auth.user()?.profile?.email }}</span>
              <button class="logout-btn" (click)="auth.logout()">Logout</button>
            </div>
          } @else {
            <button class="login-btn" (click)="auth.login()">Login</button>
          }
        </div>
      </aside>

      <main class="main">
        <router-outlet />
      </main>
    </div>
  `,
  styleUrl: './app.scss',
})
export class App {
  readonly auth = inject(AuthService);
}
