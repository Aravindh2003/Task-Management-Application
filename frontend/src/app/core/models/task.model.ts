export interface Task {
  id: string;
  name: string;
  description: string | null;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface CreateTaskRequest {
  name: string;
  description?: string;
}

export interface UpdateTaskRequest {
  name: string;
  description?: string;
  status: TaskStatus;
}

export interface UpdateStatusRequest {
  status: TaskStatus;
}

export interface TaskStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  completionPercentage: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  timestamp: string;
  data: T;
  errors: string[] | null;
  status: number;
}
