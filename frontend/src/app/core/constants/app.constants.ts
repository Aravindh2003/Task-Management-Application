import { environment } from '../../../environments/environment';

export const API_ENDPOINTS = {
  tasks: `${environment.apiBaseUrl}/tasks`,
  taskById: (id: string) => `${environment.apiBaseUrl}/tasks/${id}`,
  taskStatus: (id: string) => `${environment.apiBaseUrl}/tasks/${id}/status`,
  taskStats: `${environment.apiBaseUrl}/tasks/stats`
} as const;

export const TASK_STATUS_LABELS: Record<string, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done'
} as const;

export const TASK_STATUS_COLORS: Record<string, string> = {
  TODO: 'warn',
  IN_PROGRESS: 'accent',
  DONE: 'primary'
} as const;

export const VALIDATION = {
  TASK_NAME_MIN: 3,
  TASK_NAME_MAX: 100,
  TASK_DESCRIPTION_MAX: 500
} as const;
