import { TestBed } from '@angular/core/testing';
import { TaskStateService } from './task-state.service';
import { TaskApiService } from './task-api.service';
import { NotificationService } from './notification.service';
import { of, throwError } from 'rxjs';
import { Task } from '../models/task.model';

describe('TaskStateService', () => {
  let service: TaskStateService;
  let apiSpy: jasmine.SpyObj<TaskApiService>;
  let notifySpy: jasmine.SpyObj<NotificationService>;

  const mockTask: Task = {
    id: '1', name: 'Test', description: null,
    status: 'TODO', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z'
  };

  beforeEach(() => {
    apiSpy = jasmine.createSpyObj('TaskApiService', ['getTasks', 'getTaskById', 'createTask', 'updateTask', 'updateTaskStatus', 'deleteTask', 'getStats']);
    notifySpy = jasmine.createSpyObj('NotificationService', ['showSuccess', 'showError']);

    TestBed.configureTestingModule({
      providers: [
        TaskStateService,
        { provide: TaskApiService, useValue: apiSpy },
        { provide: NotificationService, useValue: notifySpy }
      ]
    });
    service = TestBed.inject(TaskStateService);
  });

  it('should load tasks and update state', () => {
    apiSpy.getTasks.and.returnValue(of([mockTask]));

    service.loadTasks();

    expect(service.tasks$.value).toEqual([mockTask]);
    expect(service.loading$.value).toBe(false);
  });

  it('should set empty array on load error', () => {
    apiSpy.getTasks.and.returnValue(throwError(() => new Error('fail')));

    service.loadTasks();

    expect(service.tasks$.value).toEqual([]);
  });

  it('should create task and add to state', () => {
    apiSpy.createTask.and.returnValue(of(mockTask));
    apiSpy.getStats.and.returnValue(of({ total: 1, todo: 1, inProgress: 0, done: 0, completionPercentage: 0 }));

    service.createTask({ name: 'Test' }).subscribe(task => {
      expect(task.id).toBe('1');
    });

    expect(service.tasks$.value).toContain(mockTask);
    expect(notifySpy.showSuccess).toHaveBeenCalled();
  });

  it('should delete task optimistically', () => {
    service.tasks$.next([mockTask]);
    apiSpy.deleteTask.and.returnValue(of(undefined));
    apiSpy.getStats.and.returnValue(of({ total: 0, todo: 0, inProgress: 0, done: 0, completionPercentage: 0 }));

    service.deleteTask('1').subscribe();

    expect(service.tasks$.value).toEqual([]);
    expect(notifySpy.showSuccess).toHaveBeenCalled();
  });

  it('should update task status', () => {
    service.tasks$.next([mockTask]);
    const updated = { ...mockTask, status: 'DONE' as const };
    apiSpy.updateTaskStatus.and.returnValue(of(updated));
    apiSpy.getStats.and.returnValue(of({ total: 1, todo: 0, inProgress: 0, done: 1, completionPercentage: 100 }));

    service.updateTaskStatus('1', 'DONE').subscribe();

    expect(service.tasks$.value[0].status).toBe('DONE');
  });
});
