import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, finalize, tap } from 'rxjs';
import { Task, TaskStats, TaskStatus, CreateTaskRequest, UpdateTaskRequest } from '../models/task.model';
import { TaskApiService } from './task-api.service';
import { NotificationService } from './notification.service';

interface TaskState {
  tasks: Task[];
  stats: TaskStats | null;
  loading: boolean;
  error: string | null;
}

const initialState: TaskState = {
  tasks: [],
  stats: null,
  loading: false,
  error: null
};

@Injectable({ providedIn: 'root' })
export class TaskStateService {

  private readonly state$ = new BehaviorSubject<TaskState>(initialState);

  readonly tasks$ = new BehaviorSubject<Task[]>([]);
  readonly stats$ = new BehaviorSubject<TaskStats | null>(null);
  readonly loading$ = new BehaviorSubject<boolean>(false);

  constructor(
    private readonly api: TaskApiService,
    private readonly notification: NotificationService
  ) {}

  loadTasks(): void {
    if (this.tasks$.value.length > 0) return;
    this.loading$.next(true);
    this.api.getTasks().pipe(
      finalize(() => this.loading$.next(false))
    ).subscribe({
      next: tasks => this.tasks$.next(tasks),
      error: () => this.tasks$.next([])
    });
  }

  loadStats(): void {
    this.api.getStats().subscribe({
      next: stats => this.stats$.next(stats),
      error: () => {}
    });
  }

  refreshTasks(): void {
    this.api.getTasks().subscribe({
      next: tasks => this.tasks$.next(tasks),
      error: () => this.tasks$.next([])
    });
  }

  createTask(request: CreateTaskRequest): Observable<Task> {
    this.loading$.next(true);
    return this.api.createTask(request).pipe(
      tap(task => {
        this.tasks$.next([...this.tasks$.value, task]);
        this.notification.showSuccess('Task created successfully');
        this.loadStats();
      }),
      finalize(() => this.loading$.next(false))
    );
  }

  updateTask(id: string, request: UpdateTaskRequest): Observable<Task> {
    this.loading$.next(true);
    return this.api.updateTask(id, request).pipe(
      tap(updated => {
        const tasks = this.tasks$.value.map(t => t.id === id ? updated : t);
        this.tasks$.next(tasks);
        this.notification.showSuccess('Task updated successfully');
        this.loadStats();
      }),
      finalize(() => this.loading$.next(false))
    );
  }

  updateTaskStatus(id: string, status: TaskStatus): Observable<Task> {
    return this.api.updateTaskStatus(id, { status }).pipe(
      tap(updated => {
        const tasks = this.tasks$.value.map(t => t.id === id ? updated : t);
        this.tasks$.next(tasks);
        this.loadStats();
      })
    );
  }

  deleteTask(id: string): Observable<void> {
    const previous = this.tasks$.value;
    this.tasks$.next(previous.filter(t => t.id !== id));

    return this.api.deleteTask(id).pipe(
      tap(() => {
        this.loadStats();
      }),
      finalize(() => {}),
      tap({
        error: () => {
          this.tasks$.next(previous);
          this.notification.showError('Failed to delete task');
        }
      })
    );
  }

  getTaskById(id: string): Observable<Task> {
    return this.api.getTaskById(id);
  }
}
