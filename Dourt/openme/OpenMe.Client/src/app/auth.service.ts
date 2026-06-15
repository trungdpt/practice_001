import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { User, UserManager, UserManagerSettings } from 'oidc-client-ts';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly router = inject(Router);
  private readonly userManager: UserManager;

  readonly isAuthenticated = signal(false);
  readonly user = signal<User | null>(null);

  private readonly settings: UserManagerSettings = {
    authority: 'http://localhost:5000',
    client_id: 'openme-client',
    redirect_uri: window.location.origin,
    post_logout_redirect_uri: window.location.origin,
    response_type: 'code',
    scope: 'openid profile email roles admin-api offline_access',
    automaticSilentRenew: true,
  };

  constructor() {
    this.userManager = new UserManager(this.settings);
  }

  async init(): Promise<void> {
    try {
      if (window.location.search.includes('code=')) {
        const user = await this.userManager.signinRedirectCallback();
        this.user.set(user);
        this.isAuthenticated.set(true);
        await this.router.navigate(['/']);
        return;
      }
      const user = await Promise.race([
        this.userManager.getUser(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
      ]);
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

  hasRole(role: string): boolean {
    const profile = this.user()?.profile;
    if (!profile) return false;
    const roleClaim = (profile as any).role;
    if (Array.isArray(roleClaim)) return roleClaim.includes(role);
    return roleClaim === role;
  }
}
