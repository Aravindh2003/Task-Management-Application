package com.taskmanager.service;

import com.taskmanager.dto.*;

import java.util.List;

public interface TaskService {

    TaskResponse createTask(CreateTaskRequest request);

    TaskResponse getTaskById(String id);

    List<TaskResponse> getAllTasks();

    TaskResponse updateTask(String id, UpdateTaskRequest request);

    TaskResponse updateTaskStatus(String id, UpdateStatusRequest request);

    void deleteTask(String id);

    TaskStatsResponse getTaskStats();
}
