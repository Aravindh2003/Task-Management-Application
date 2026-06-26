package com.taskmanager.service;

import com.taskmanager.constant.AppConstants;
import com.taskmanager.dto.*;
import com.taskmanager.exception.TaskNotFoundException;
import com.taskmanager.mapper.TaskMapper;
import com.taskmanager.model.Task;
import com.taskmanager.model.TaskStatus;
import com.taskmanager.repository.TaskRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class TaskServiceImpl implements TaskService {

    private static final Logger log = LoggerFactory.getLogger(TaskServiceImpl.class);

    private final TaskRepository taskRepository;
    private final TaskMapper taskMapper;

    public TaskServiceImpl(TaskRepository taskRepository, TaskMapper taskMapper) {
        this.taskRepository = taskRepository;
        this.taskMapper = taskMapper;
    }

    @Override
    public TaskResponse createTask(CreateTaskRequest request) {
        log.info("Creating task with name: {}", request.getName().trim());
        Task task = taskMapper.toEntity(request);
        Task saved = taskRepository.save(task);
        log.info("Task created with id: {}", saved.getId());
        return taskMapper.toResponse(saved);
    }

    @Override
    public TaskResponse getTaskById(String id) {
        log.debug("Fetching task with id: {}", id);
        Task task = findTaskOrThrow(id);
        return taskMapper.toResponse(task);
    }

    @Override
    public List<TaskResponse> getAllTasks() {
        log.debug("Fetching all tasks");
        return taskRepository.findAll().stream()
                .map(taskMapper::toResponse)
                .toList();
    }

    @Override
    public TaskResponse updateTask(String id, UpdateTaskRequest request) {
        log.info("Updating task with id: {}", id);
        Task task = findTaskOrThrow(id);
        taskMapper.updateEntity(task, request);
        task.setUpdatedAt(Instant.now());
        Task saved = taskRepository.save(task);
        log.info("Task updated with id: {}", saved.getId());
        return taskMapper.toResponse(saved);
    }

    @Override
    public TaskResponse updateTaskStatus(String id, UpdateStatusRequest request) {
        log.info("Updating status of task {} to {}", id, request.getStatus());
        Task task = findTaskOrThrow(id);
        task.setStatus(TaskStatus.valueOf(request.getStatus().toUpperCase()));
        task.setUpdatedAt(Instant.now());
        Task saved = taskRepository.save(task);
        return taskMapper.toResponse(saved);
    }

    @Override
    public void deleteTask(String id) {
        log.info("Deleting task with id: {}", id);
        if (!taskRepository.existsById(id)) {
            throw new TaskNotFoundException(String.format(AppConstants.TASK_NOT_FOUND, id));
        }
        taskRepository.deleteById(id);
        log.info("Task deleted with id: {}", id);
    }

    @Override
    public TaskStatsResponse getTaskStats() {
        log.debug("Computing task statistics");
        var stats = new TaskStatsResponse();
        long total = taskRepository.count();
        long done = taskRepository.countByStatus(TaskStatus.DONE);

        stats.setTotal(total);
        stats.setTodo(taskRepository.countByStatus(TaskStatus.TODO));
        stats.setInProgress(taskRepository.countByStatus(TaskStatus.IN_PROGRESS));
        stats.setDone(done);
        stats.setCompletionPercentage(total > 0 ? Math.round((double) done / total * 100.0 * 10) / 10.0 : 0.0);
        return stats;
    }

    private Task findTaskOrThrow(String id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException(String.format(AppConstants.TASK_NOT_FOUND, id)));
    }
}
