import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserDto {
  id: string;
  userName: string;
  email: string;
  fullName: string;
  isActive: boolean;
  lockoutEnd: string | null;
  createdAt: string;
  roles: string[];
}

export interface RoleDto {
  id: string;
  name: string;
}

export interface AuditLogDto {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string | null;
  oldValues: string | null;
  newValues: string | null;
  ipAddress: string | null;
  timestamp: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  fullName: string;
  roles: string[];
}

export interface UpdateUserRequest {
  email: string;
  fullName: string;
  isActive: boolean;
  roles: string[];
}

export interface CreateRoleRequest {
  name: string;
}

export interface UpdateRoleRequest {
  name: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  register(data: RegisterRequest): Observable<void> {
    return this.http.post<void>('/api/auth/register', data);
  }

  getUsers(page = 1, pageSize = 10): Observable<PagedResult<UserDto>> {
    const params = new HttpParams().set('page', page).set('pageSize', pageSize);
    return this.http.get<PagedResult<UserDto>>('/api/users', { params });
  }

  getUser(id: string): Observable<UserDto> {
    return this.http.get<UserDto>(`/api/users/${id}`);
  }

  createUser(data: CreateUserRequest): Observable<UserDto> {
    return this.http.post<UserDto>('/api/users', data);
  }

  updateUser(id: string, data: UpdateUserRequest): Observable<void> {
    return this.http.put<void>(`/api/users/${id}`, data);
  }

  deleteUser(id: string): Observable<void> {
    return this.http.delete<void>(`/api/users/${id}`);
  }

  lockUser(id: string, isLocked: boolean): Observable<void> {
    return this.http.post<void>(`/api/users/${id}/lock`, { id, isLocked });
  }

  getRoles(): Observable<RoleDto[]> {
    return this.http.get<RoleDto[]>('/api/roles');
  }

  getRole(id: string): Observable<RoleDto> {
    return this.http.get<RoleDto>(`/api/roles/${id}`);
  }

  createRole(data: CreateRoleRequest): Observable<RoleDto> {
    return this.http.post<RoleDto>('/api/roles', data);
  }

  updateRole(id: string, data: UpdateRoleRequest): Observable<void> {
    return this.http.put<void>(`/api/roles/${id}`, data);
  }

  deleteRole(id: string): Observable<void> {
    return this.http.delete<void>(`/api/roles/${id}`);
  }

  getAuditLogs(page = 1, pageSize = 10): Observable<PagedResult<AuditLogDto>> {
    const params = new HttpParams().set('page', page).set('pageSize', pageSize);
    return this.http.get<PagedResult<AuditLogDto>>('/api/audit-logs', { params });
  }

  getAuditLogsByEntity(entityType: string, entityId: string): Observable<AuditLogDto[]> {
    const params = new HttpParams().set('entityType', entityType).set('entityId', entityId);
    return this.http.get<AuditLogDto[]>('/api/audit-logs/by-entity', { params });
  }
}
