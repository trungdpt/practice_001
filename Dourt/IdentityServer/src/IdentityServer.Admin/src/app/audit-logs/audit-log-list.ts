import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService, AuditLogDto, PagedResult } from '../api.service';

@Component({
  selector: 'app-audit-log-list',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="page">
      <h1>Audit Logs</h1>

      <table class="table">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>User</th>
            <th>Action</th>
            <th>Entity</th>
            <th>Entity ID</th>
            <th>IP Address</th>
          </tr>
        </thead>
        <tbody>
          @for (log of logs(); track log.id) {
            <tr>
              <td>{{ log.timestamp | date: 'medium' }}</td>
              <td>{{ log.userId }}</td>
              <td>{{ log.action }}</td>
              <td>{{ log.entityType }}</td>
              <td>{{ log.entityId }}</td>
              <td>{{ log.ipAddress }}</td>
            </tr>
          } @empty {
            <tr><td colspan="6">No audit logs found.</td></tr>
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
    h1 { margin-bottom: 1.5rem; }
    .table { width: 100%; border-collapse: collapse; }
    .table th, .table td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #ddd; font-size: 0.875rem; }
    .table th { background: #f5f5f5; font-weight: 600; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 1rem; margin-top: 1.5rem; }
    .pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn { padding: 0.4rem 0.8rem; border: 1px solid #ccc; border-radius: 4px; cursor: pointer; background: #fff; }
  `],
})
export class AuditLogList implements OnInit {
  private readonly api = inject(ApiService);
  readonly logs = signal<AuditLogDto[]>([]);
  readonly page = signal(1);
  readonly pageSize = signal(10);
  readonly totalPages = signal(1);

  ngOnInit(): void {
    this.loadLogs();
  }

  private loadLogs(): void {
    this.api.getAuditLogs(this.page(), this.pageSize()).subscribe({
      next: (result: PagedResult<AuditLogDto>) => {
        this.logs.set(result.items);
        this.totalPages.set(result.totalPages);
      },
      error: (err) => console.error('Failed to load audit logs', err),
    });
  }

  prevPage(): void {
    if (this.page() > 1) {
      this.page.update(p => p - 1);
      this.loadLogs();
    }
  }

  nextPage(): void {
    if (this.page() < this.totalPages()) {
      this.page.update(p => p + 1);
      this.loadLogs();
    }
  }
}
