import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService, UserDto, PagedResult } from '../api.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Users</h1>
        <a routerLink="/users/new" class="btn btn-primary">Create User</a>
      </div>

      <table class="table">
        <thead>
          <tr>
            <th>Email</th>
            <th>Full Name</th>
            <th>Roles</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (user of users(); track user.id) {
            <tr>
              <td>{{ user.email }}</td>
              <td>{{ user.fullName }}</td>
              <td>{{ user.roles.join(', ') }}</td>
              <td>
                <span [class.active]="user.isActive" [class.inactive]="!user.isActive">
                  {{ user.isActive ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td>{{ user.createdAt | date }}</td>
              <td class="actions">
                <a [routerLink]="['/users', user.id]" class="btn btn-sm">Edit</a>
                <button class="btn btn-sm btn-danger" (click)="deleteUser(user.id)">Delete</button>
                <button class="btn btn-sm" (click)="toggleLock(user)">
                  {{ user.lockoutEnd ? 'Unlock' : 'Lock' }}
                </button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="6">No users found.</td></tr>
          }
        </tbody>
      </table>

      <div class="pagination">
        <button (click)="prevPage()" [disabled]="page() <= 1">Previous</button>
        <span>Page {{ page() }} of {{ totalPages() }}</span>
        <button (click)="nextPage()" [disabled]="page() >= totalPages()">Next</button>
      </div>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
    .table { width: 100%; border-collapse: collapse; }
    .table th, .table td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #ddd; }
    .table th { background: #f5f5f5; font-weight: 600; }
    .active { color: green; }
    .inactive { color: red; }
    .actions { display: flex; gap: 0.5rem; }
    .btn { padding: 0.4rem 0.8rem; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; text-decoration: none; color: inherit; background: #fff; font-size: 0.875rem; }
    .btn-primary { background: #007bff; color: #fff; border-color: #007bff; }
    .btn-danger { background: #dc3545; color: #fff; border-color: #dc3545; }
    .btn-sm { padding: 0.25rem 0.5rem; font-size: 0.8rem; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1.5rem; }
    .pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
  `],
})
export class UserList implements OnInit {
  private readonly api = inject(ApiService);
  readonly users = signal<UserDto[]>([]);
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly totalPages = signal(1);

  ngOnInit(): void {
    this.loadUsers();
  }

  private loadUsers(): void {
    this.api.getUsers(this.page(), this.pageSize()).subscribe({
      next: (result: PagedResult<UserDto>) => {
        this.users.set(result.items);
        this.totalPages.set(result.totalPages);
      },
      error: (err) => console.error('Failed to load users', err),
    });
  }

  prevPage(): void {
    if (this.page() > 1) {
      this.page.update(p => p - 1);
      this.loadUsers();
    }
  }

  nextPage(): void {
    if (this.page() < this.totalPages()) {
      this.page.update(p => p + 1);
      this.loadUsers();
    }
  }

  deleteUser(id: string): void {
    if (!confirm('Delete this user?')) return;
    this.api.deleteUser(id).subscribe(() => this.loadUsers());
  }

  toggleLock(user: UserDto): void {
    const isLocked = !!user.lockoutEnd;
    this.api.lockUser(user.id, !isLocked).subscribe(() => this.loadUsers());
  }
}
