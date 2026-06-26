import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TaskApiService } from './task-api.service';
import { API_ENDPOINTS } from '../constants/app.constants';

describe('TaskApiService', () => {
  let service: TaskApiService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskApiService]
    });
    service = TestBed.inject(TaskApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should fetch all tasks', () => {
    const mockResponse = { success: true, data: [{ id: '1', name: 'Test', status: 'TODO' }] };

    service.getTasks().subscribe(tasks => {
      expect(tasks.length).toBe(1);
      expect(tasks[0].name).toBe('Test');
    });

    const req = httpMock.expectOne(API_ENDPOINTS.tasks);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should create a task', () => {
    const mockResponse = { success: true, data: { id: '1', name: 'New', status: 'TODO' } };
    const request = { name: 'New' };

    service.createTask(request).subscribe(task => {
      expect(task.id).toBe('1');
      expect(task.name).toBe('New');
    });

    const req = httpMock.expectOne(API_ENDPOINTS.tasks);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(mockResponse);
  });

  it('should update a task', () => {
    const mockResponse = { success: true, data: { id: '1', name: 'Updated', status: 'IN_PROGRESS' } };
    const request = { name: 'Updated', status: 'IN_PROGRESS' as const };

    service.updateTask('1', request).subscribe(task => {
      expect(task.name).toBe('Updated');
    });

    const req = httpMock.expectOne(API_ENDPOINTS.taskById('1'));
    expect(req.request.method).toBe('PUT');
    req.flush(mockResponse);
  });

  it('should delete a task', () => {
    const mockResponse = { success: true, data: null };

    service.deleteTask('1').subscribe();

    const req = httpMock.expectOne(API_ENDPOINTS.taskById('1'));
    expect(req.request.method).toBe('DELETE');
    req.flush(mockResponse);
  });

  it('should update task status', () => {
    const mockResponse = { success: true, data: { id: '1', name: 'Test', status: 'DONE' } };

    service.updateTaskStatus('1', { status: 'DONE' }).subscribe(task => {
      expect(task.status).toBe('DONE');
    });

    const req = httpMock.expectOne(API_ENDPOINTS.taskStatus('1'));
    expect(req.request.method).toBe('PATCH');
    req.flush(mockResponse);
  });

  it('should fetch stats', () => {
    const mockResponse = { success: true, data: { total: 5, todo: 2, inProgress: 1, done: 2, completionPercentage: 40 } };

    service.getStats().subscribe(stats => {
      expect(stats.total).toBe(5);
      expect(stats.completionPercentage).toBe(40);
    });

    const req = httpMock.expectOne(API_ENDPOINTS.taskStats);
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });
});
