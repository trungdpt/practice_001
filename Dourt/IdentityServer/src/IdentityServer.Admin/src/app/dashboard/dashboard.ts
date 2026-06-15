import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="dashboard">
      <h1>Admin Dashboard</h1>
      <div class="cards">
        <a routerLink="/users" class="card">
          <h3>Users</h3>
          <p>Manage user accounts</p>
        </a>
        <a routerLink="/roles" class="card">
          <h3>Roles</h3>
          <p>Manage roles and permissions</p>
        </a>
        <a routerLink="/audit-logs" class="card">
          <h3>Audit Logs</h3>
          <p>View system activity</p>
        </a>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { padding: 2rem; }
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 1.5rem; margin-top: 2rem; }
    .card { display: block; padding: 2rem; border: 1px solid #ddd; border-radius: 8px; text-decoration: none; color: inherit; transition: box-shadow 0.2s; }
    .card:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
    .card h3 { margin: 0 0 0.5rem; }
    .card p { margin: 0; color: #666; }
  `],
})
export class Dashboard {}
