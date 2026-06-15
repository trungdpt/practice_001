import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService, RoleDto } from '../api.service';

@Component({
  selector: 'app-role-list',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <h1>Roles</h1>

      <div class="create-form">
        <input type="text" [(ngModel)]="newRoleName" placeholder="New role name" />
        <button class="btn btn-primary" (click)="createRole()">Create</button>
      </div>

      <table class="table">
        <thead>
          <tr><th>Name</th><th>Actions</th></tr>
        </thead>
        <tbody>
          @for (role of roles(); track role.id) {
            <tr>
              @if (editingId() === role.id) {
                <td><input type="text" [(ngModel)]="editName" /></td>
                <td class="actions">
                  <button class="btn btn-sm" (click)="saveEdit(role.id)">Save</button>
                  <button class="btn btn-sm" (click)="cancelEdit()">Cancel</button>
                </td>
              } @else {
                <td>{{ role.name }}</td>
                <td class="actions">
                  <button class="btn btn-sm" (click)="startEdit(role)">Edit</button>
                  <button class="btn btn-sm btn-danger" (click)="deleteRole(role.id)">Delete</button>
                </td>
              }
            </tr>
          } @empty {
            <tr><td colspan="2">No roles found.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 600px; }
    h1 { margin-bottom: 1.5rem; }
    .create-form { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
    .create-form input { flex: 1; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; }
    .table { width: 100%; border-collapse: collapse; }
    .table th, .table td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #ddd; }
    .table th { background: #f5f5f5; font-weight: 600; }
    .table input { padding: 0.4rem; border: 1px solid #ccc; border-radius: 4px; width: 100%; }
    .actions { display: flex; gap: 0.5rem; }
    .btn { padding: 0.4rem 0.8rem; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; font-size: 0.875rem; background: #fff; }
    .btn-primary { background: #007bff; color: #fff; border-color: #007bff; }
    .btn-danger { background: #dc3545; color: #fff; border-color: #dc3545; }
    .btn-sm { padding: 0.25rem 0.5rem; font-size: 0.8rem; }
  `],
})
export class RoleList implements OnInit {
  private readonly api = inject(ApiService);
  readonly roles = signal<RoleDto[]>([]);
  readonly editingId = signal<string | null>(null);
  newRoleName = '';
  editName = '';

  ngOnInit(): void {
    this.loadRoles();
  }

  private loadRoles(): void {
    this.api.getRoles().subscribe(roles => this.roles.set(roles));
  }

  createRole(): void {
    if (!this.newRoleName.trim()) return;
    this.api.createRole({ name: this.newRoleName }).subscribe(() => {
      this.newRoleName = '';
      this.loadRoles();
    });
  }

  startEdit(role: RoleDto): void {
    this.editingId.set(role.id);
    this.editName = role.name;
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editName = '';
  }

  saveEdit(id: string): void {
    if (!this.editName.trim()) return;
    this.api.updateRole(id, { name: this.editName }).subscribe(() => {
      this.editingId.set(null);
      this.loadRoles();
    });
  }

  deleteRole(id: string): void {
    if (!confirm('Delete this role?')) return;
    this.api.deleteRole(id).subscribe(() => this.loadRoles());
  }
}
