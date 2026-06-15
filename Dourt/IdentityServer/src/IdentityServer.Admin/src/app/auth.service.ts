import { Injectable, inject, signal } from '@angular/core';
import { User, UserManager, UserManagerSettings } from 'oidc-client-ts';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly userManager: UserManager;
  readonly isAuthenticated = signal(false);
  readonly user = signal<User | null>(null);

  private readonly settings: UserManagerSettings = {
    authority: 'http://localhost:5000',
    client_id: 'dourt-admin',
    redirect_uri: 'http://localhost:4200/callback',
    post_logout_redirect_uri: 'http://localhost:4200',
    response_type: 'code',
    scope: 'openid profile email roles admin-api offline_access',
    automaticSilentRenew: true,
    silent_redirect_uri: 'http://localhost:4200/silent-renew.html',
  };

  constructor() {
    this.userManager = new UserManager(this.settings);
  }

  async init(): Promise<void> {
    try {
      if (window.location.pathname === '/callback') {
        const user = await this.userManager.signinRedirectCallback();
        this.user.set(user);
        this.isAuthenticated.set(true);
        await this.router.navigate(['/dashboard']);
        return;
      }

      const user = await this.userManager.getUser();
      if (user && !user.expired) {
        this.user.set(user);
        this.isAuthenticated.set(true);
      }
    } catch (err) {
      console.error('Auth init error:', err);
    }
  }

  login(): void {
    this.userManager.signinRedirect();
  }

  async logout(): Promise<void> {
    await this.userManager.signoutRedirect();
    this.user.set(null);
    this.isAuthenticated.set(false);
  }

  getAccessToken(): string | undefined {
    return this.user()?.access_token;
  }
}
