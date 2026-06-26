import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_ENDPOINTS } from '../constants/app.constants';
import { ApiResponse, CreateTaskRequest, Task, TaskStats, UpdateStatusRequest, UpdateTaskRequest } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskApiService {

  constructor(private readonly http: HttpClient) {}

  getTasks(): Observable<Task[]> {
    return this.http.get<ApiResponse<Task[]>>(API_ENDPOINTS.tasks).pipe(map(res => res.data));
  }

  getTaskById(id: string): Observable<Task> {
    return this.http.get<ApiResponse<Task>>(API_ENDPOINTS.taskById(id)).pipe(map(res => res.data));
  }

  createTask(request: CreateTaskRequest): Observable<Task> {
    return this.http.post<ApiResponse<Task>>(API_ENDPOINTS.tasks, request).pipe(map(res => res.data));
  }

  updateTask(id: string, request: UpdateTaskRequest): Observable<Task> {
    return this.http.put<ApiResponse<Task>>(API_ENDPOINTS.taskById(id), request).pipe(map(res => res.data));
  }

  updateTaskStatus(id: string, request: UpdateStatusRequest): Observable<Task> {
    return this.http.patch<ApiResponse<Task>>(API_ENDPOINTS.taskStatus(id), request).pipe(map(res => res.data));
  }

  deleteTask(id: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(API_ENDPOINTS.taskById(id)).pipe(map(() => undefined));
  }

  getStats(): Observable<TaskStats> {
    return this.http.get<ApiResponse<TaskStats>>(API_ENDPOINTS.taskStats).pipe(map(res => res.data));
  }
}
