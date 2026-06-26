import { Component, OnInit, ChangeDetectionStrategy, DestroyRef, inject, ViewChild, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TaskStateService } from '@core/services/task-state.service';
import { Task } from '@core/models/task.model';
import { TASK_STATUS_LABELS } from '@core/constants/app.constants';
import { CsvExportService } from '@core/services/csv-export.service';
import { ConfirmDialogComponent } from '@shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-task-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, RouterLink, FormsModule,
    MatTableModule, MatSortModule, MatPaginatorModule,
    MatInputModule, MatFormFieldModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatMenuModule,
    MatDialogModule, MatTooltipModule, MatSnackBarModule
  ],
  template: `
    <div class="page-header">
      <h1 class="page-title">Tasks</h1>
      <div class="header-actions">
        <button mat-stroked-button (click)="exportCsv()" matTooltip="Export as CSV" class="export-btn">
          <mat-icon>download</mat-icon> Export
        </button>
      </div>
    </div>

    <div class="filters-bar">
      <div class="search-wrap">
        <mat-icon class="search-icon">search</mat-icon>
        <input class="search-input" [(ngModel)]="searchTerm" (ngModelChange)="applyFilter()" #searchInput
               placeholder="Search tasks... (press /)" aria-label="Search tasks">
      </div>
      <div class="filter-chips">
        <button class="filter-chip" [class.active]="statusFilter === ''" (click)="setFilter('')">All</button>
        <button class="filter-chip todo" [class.active]="statusFilter === 'TODO'" (click)="setFilter('TODO')">Pending</button>
        <button class="filter-chip in-progress" [class.active]="statusFilter === 'IN_PROGRESS'" (click)="setFilter('IN_PROGRESS')">In Progress</button>
        <button class="filter-chip done" [class.active]="statusFilter === 'DONE'" (click)="setFilter('DONE')">Completed</button>
      </div>
    </div>

    @if (loading$ | async) {
      <div class="card">
        @for (i of [1,2,3,4,5]; track i) {
          <div class="skeleton" style="height: 56px; margin-bottom: 12px; border-radius: 12px;"></div>
        }
      </div>
    } @else if (dataSource.filteredData.length === 0) {
      <div class="empty-state card">
        <mat-icon>filter_list_off</mat-icon>
        @if (statusFilter || searchTerm) {
          <h3>No matching tasks</h3>
          <p>No tasks found for the current filter. Try clearing your filters.</p>
          <button mat-raised-button color="primary" (click)="clearFilters()">
            <mat-icon>clear_all</mat-icon> Clear Filters
          </button>
        } @else {
          <h3>No tasks yet</h3>
          <p>Create your first task to get started</p>
          <a mat-raised-button color="primary" routerLink="/tasks/new">
            <mat-icon>add</mat-icon> Create Task
          </a>
        }
      </div>
    } @else {
      <div class="task-list-card">
        <table mat-table [dataSource]="dataSource" matSort [trackBy]="trackById">

          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Task Name</th>
            <td mat-cell *matCellDef="let task">
              <div class="task-name-cell" [matTooltip]="task.name + (task.description ? '\n' + task.description : '')" matTooltipClass="task-tooltip">
                <span class="task-name">{{ task.name }}</span>
                @if (task.description) {
                  <span class="task-desc">{{ task.description }}</span>
                }
              </div>
            </td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Status</th>
            <td mat-cell *matCellDef="let task">
              <span class="status-chip" [ngClass]="getStatusClass(task.status)">
                {{ getStatusLabel(task.status) }}
              </span>
            </td>
          </ng-container>

          <ng-container matColumnDef="createdAt">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Created</th>
            <td mat-cell *matCellDef="let task" class="date-cell">{{ task.createdAt | date:'MMM d, y' }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let task">
              <div class="action-buttons">
                @if (task.status !== 'DONE') {
                  <button mat-icon-button matTooltip="Mark Complete" class="action-complete" (click)="markDone(task)">
                    <mat-icon>check_circle_outline</mat-icon>
                  </button>
                }
                <a mat-icon-button matTooltip="Edit" [routerLink]="['/tasks', task.id, 'edit']">
                  <mat-icon>edit</mat-icon>
                </a>
                <button mat-icon-button matTooltip="Delete" class="action-delete" (click)="confirmDelete(task)">
                  <mat-icon>delete_outline</mat-icon>
                </button>
              </div>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns; sticky: true"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="task-row"></tr>
        </table>

        <mat-paginator [pageSizeOptions]="[5, 10, 25]" showFirstLastButtons></mat-paginator>
      </div>
    }
  `,
  styles: [`
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(16px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .header-actions {
      display: flex;
      gap: 10px;
    }

    .export-btn {
      border-radius: 12px !important;
      border: 2px solid var(--border) !important;
      font-weight: 600 !important;
      font-size: 13px !important;
      transition: all 0.2s ease !important;
      &:hover {
        border-color: var(--primary) !important;
        color: var(--primary) !important;
        background: rgba(99, 102, 241, 0.05) !important;
      }
    }

    .filters-bar {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-bottom: 28px;
      animation: fadeInUp 0.4s ease forwards;
    }

    .search-wrap {
      position: relative;
      max-width: 420px;
    }

    .search-icon {
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
      font-size: 20px;
      width: 20px;
      height: 20px;
      transition: color 0.2s ease;
    }

    .search-input {
      width: 100%;
      padding: 15px 16px 15px 48px;
      border-radius: 16px;
      border: 2px solid var(--border);
      background: var(--bg-card);
      color: var(--text-primary);
      font-size: 14px;
      font-family: inherit;
      outline: none;
      transition: all 0.3s ease;
      box-shadow: var(--shadow-xs);

      &:focus {
        border-color: var(--primary);
        box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
      }

      &::placeholder { color: var(--text-muted); }
    }

    .filter-chips {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .filter-chip {
      padding: 10px 20px;
      border-radius: 24px;
      border: 2px solid var(--border);
      background: var(--bg-card);
      color: var(--text-secondary);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.25s ease;

      &:hover {
        border-color: var(--primary);
        color: var(--primary);
        transform: translateY(-2px);
      }

      &.active {
        background: var(--primary);
        color: white;
        border-color: var(--primary);
        box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35);
        transform: translateY(-2px);
      }

      &.todo.active { background: #f59e0b; border-color: #f59e0b; box-shadow: 0 4px 14px rgba(245, 158, 11, 0.35); }
      &.in-progress.active { background: #3b82f6; border-color: #3b82f6; box-shadow: 0 4px 14px rgba(59, 130, 246, 0.35); }
      &.done.active { background: #10b981; border-color: #10b981; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35); }
    }

    .task-list-card {
      background: var(--bg-card);
      border-radius: 22px;
      border: 1px solid var(--border);
      overflow: hidden;
      box-shadow: var(--shadow-sm);
      animation: fadeInUp 0.5s ease forwards;
    }

    :host ::ng-deep .mat-mdc-table {
      width: 100%;
      table-layout: fixed;
    }

    :host ::ng-deep .mat-column-name {
      width: 45%;
      padding-right: 16px;
    }

    :host ::ng-deep .mat-column-status {
      width: 20%;
    }

    :host ::ng-deep .mat-column-createdAt {
      width: 20%;
    }

    :host ::ng-deep .mat-column-actions {
      width: 15%;
      text-align: right;
    }

    :host ::ng-deep .mat-mdc-header-cell {
      font-weight: 700;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-muted);
      background: var(--bg-primary);
      border-bottom: 1px solid var(--border);
      padding: 14px 16px;
    }

    :host ::ng-deep .mat-mdc-cell {
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
      vertical-align: middle;
    }

    :host ::ng-deep .mat-mdc-row:last-child .mat-mdc-cell {
      border-bottom: none;
    }

    .task-name-cell {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }

    .task-name {
      font-weight: 600;
      color: var(--text-primary);
      font-size: 14px;
      line-height: 1.4;
      transition: color 0.2s ease;
    }

    .task-row:hover .task-name {
      color: var(--primary);
      font-weight: 700;
    }

    .task-desc {
      font-size: 12px;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .date-cell {
      color: var(--text-secondary);
      font-size: 13px;
    }

    .task-row {
      transition: background 0.15s ease;
      &:hover {
        background: rgba(99, 102, 241, 0.03);
        .action-buttons { opacity: 1; }
      }
    }

    .action-buttons {
      display: flex;
      gap: 0;
      justify-content: flex-end;
      opacity: 0.5;
      transition: opacity 0.2s ease;
    }

    .action-complete {
      mat-icon { color: var(--success); }
      &:hover { background: var(--success-bg); border-radius: 50%; }
    }
    .action-delete {
      mat-icon { color: var(--danger); }
      &:hover { background: var(--danger-bg); border-radius: 50%; }
    }

    :host ::ng-deep .mat-mdc-paginator {
      border-top: 1px solid var(--border);
      background: transparent;
    }

    @media (max-width: 768px) {
      :host ::ng-deep .mat-column-createdAt { display: none; }
      :host ::ng-deep .mat-column-name { width: 50%; }
      :host ::ng-deep .mat-column-status { width: 25%; }
      :host ::ng-deep .mat-column-actions { width: 25%; }
    }

    @media (max-width: 480px) {
      :host ::ng-deep .mat-column-status { display: none; }
      :host ::ng-deep .mat-column-name { width: 65%; }
      :host ::ng-deep .mat-column-actions { width: 35%; }
    }
  `]
})
export class TaskListComponent implements OnInit {

  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);
  private readonly taskState = inject(TaskStateService);
  private readonly csvExport = inject(CsvExportService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

  readonly loading$ = this.taskState.loading$;
  readonly displayedColumns = ['name', 'status', 'createdAt', 'actions'];
  readonly dataSource = new MatTableDataSource<Task>([]);
  readonly statusLabels = TASK_STATUS_LABELS;

  searchTerm = '';
  statusFilter = '';

  @ViewChild(MatSort) set sort(sort: MatSort) {
    if (sort) this.dataSource.sort = sort;
  }

  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator) {
    if (paginator) this.dataSource.paginator = paginator;
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent): void {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;

    switch (event.key) {
      case '/':
        event.preventDefault();
        this.searchInput?.nativeElement?.focus();
        break;
      case 'n':
      case 'N':
        if (!event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          this.router.navigate(['/tasks/new']);
        }
        break;
    }
  }

  ngOnInit(): void {
    this.taskState.loadTasks();
    this.taskState.tasks$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(tasks => {
      this.dataSource.data = tasks;
    });

    this.dataSource.filterPredicate = (task: Task, filter: string) => {
      const parsed = JSON.parse(filter);
      const matchesSearch = task.name.toLowerCase().includes(parsed.search);
      const matchesStatus = !parsed.status || task.status === parsed.status;
      return matchesSearch && matchesStatus;
    };
  }

  setFilter(status: string): void {
    this.statusFilter = status;
    this.applyFilter();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.applyFilter();
  }

  applyFilter(): void {
    this.dataSource.filter = JSON.stringify({
      search: this.searchTerm.toLowerCase(),
      status: this.statusFilter
    });
  }

  trackById(_: number, task: Task): string {
    return task.id;
  }

  getStatusLabel(status: string): string {
    return this.statusLabels[status] || status;
  }

  getStatusClass(status: string): string {
    return status.toLowerCase().replace('_', '-');
  }

  exportCsv(): void {
    this.csvExport.exportTasks(this.dataSource.filteredData);
  }

  markDone(task: Task): void {
    this.taskState.updateTaskStatus(task.id, 'DONE')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  confirmDelete(task: Task): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete Task', message: `Are you sure you want to delete "${task.name}"?` }
    });

    dialogRef.afterClosed().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(confirmed => {
      if (confirmed) {
        this.taskState.deleteTask(task.id)
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe(() => {
            const ref = this.snackBar.open(`"${task.name}" deleted`, 'Undo', {
              duration: 5000,
              horizontalPosition: 'end',
              verticalPosition: 'bottom'
            });
            ref.onAction().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
              this.taskState.createTask({ name: task.name, description: task.description || undefined })
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe();
            });
          });
      }
    });
  }
}
