import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService, UserDto, RoleDto } from '../api.service';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page">
      <h1>{{ isEdit() ? 'Edit User' : 'Create User' }}</h1>

      <form #form="ngForm" (ngSubmit)="save()" class="form">
        <div class="form-group">
          <label>Email</label>
          <input type="email" name="email" [(ngModel)]="email" required />
        </div>

        @if (!isEdit()) {
          <div class="form-group">
            <label>Password</label>
            <input type="password" name="password" [(ngModel)]="password" required />
          </div>
        }

        <div class="form-group">
          <label>Full Name</label>
          <input type="text" name="fullName" [(ngModel)]="fullName" required />
        </div>

        <div class="form-group">
          <label>Roles</label>
          <div class="checkbox-group">
            @for (role of availableRoles(); track role.id) {
              <label>
                <input type="checkbox" [value]="role.name" [checked]="selectedRoles().includes(role.name)" (change)="toggleRole(role.name)" />
                {{ role.name }}
              </label>
            }
          </div>
        </div>

        @if (isEdit()) {
          <div class="form-group">
            <label>Active</label>
            <input type="checkbox" name="isActive" [(ngModel)]="isActive" />
          </div>
        }

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="form.invalid">Save</button>
          <a routerLink="/users" class="btn">Cancel</a>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .page { padding: 2rem; max-width: 600px; }
    .form { display: flex; flex-direction: column; gap: 1rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
    .form-group label { font-weight: 600; }
    .form-group input[type="text"], .form-group input[type="email"], .form-group input[type="password"] { padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; }
    .checkbox-group { display: flex; flex-direction: column; gap: 0.25rem; }
    .checkbox-group label { font-weight: normal; }
    .form-actions { display: flex; gap: 1rem; margin-top: 1rem; }
    .btn { padding: 0.5rem 1rem; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; text-decoration: none; color: inherit; background: #fff; }
    .btn-primary { background: #007bff; color: #fff; border-color: #007bff; }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
  `],
})
export class UserForm implements OnInit {
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly isEdit = signal(false);
  readonly availableRoles = signal<RoleDto[]>([]);
  readonly selectedRoles = signal<string[]>([]);

  email = '';
  password = '';
  fullName = '';
  isActive = true;
  private userId = '';

  ngOnInit(): void {
    this.api.getRoles().subscribe(roles => this.availableRoles.set(roles));

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.userId = id;
      this.api.getUser(id).subscribe(user => {
        this.email = user.email;
        this.fullName = user.fullName;
        this.isActive = user.isActive;
        this.selectedRoles.set(user.roles);
      });
    }
  }

  toggleRole(roleName: string): void {
    this.selectedRoles.update(roles =>
      roles.includes(roleName) ? roles.filter(r => r !== roleName) : [...roles, roleName]
    );
  }

  save(): void {
    if (this.isEdit()) {
      this.api.updateUser(this.userId, {
        email: this.email,
        fullName: this.fullName,
        isActive: this.isActive,
        roles: this.selectedRoles(),
      }).subscribe(() => this.router.navigate(['/users']));
    } else {
      this.api.createUser({
        email: this.email,
        password: this.password,
        fullName: this.fullName,
        roles: this.selectedRoles(),
      }).subscribe(() => this.router.navigate(['/users']));
    }
  }
}
