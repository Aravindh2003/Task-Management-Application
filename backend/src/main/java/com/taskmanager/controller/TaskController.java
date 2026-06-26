package com.taskmanager.controller;

import com.taskmanager.constant.AppConstants;
import com.taskmanager.dto.*;
import com.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(AppConstants.API_BASE_PATH + AppConstants.TASKS_PATH)
public class TaskController {

    private static final Logger log = LoggerFactory.getLogger(TaskController.class);

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<TaskResponse>> createTask(@Valid @RequestBody CreateTaskRequest request) {
        log.info("POST /tasks - Creating new task");
        TaskResponse task = taskService.createTask(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(task, AppConstants.TASK_CREATED, HttpStatus.CREATED.value()));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<TaskResponse>>> getAllTasks() {
        log.debug("GET /tasks - Fetching all tasks");
        List<TaskResponse> tasks = taskService.getAllTasks();
        return ResponseEntity.ok(ApiResponse.success(tasks, AppConstants.TASKS_RETRIEVED, HttpStatus.OK.value()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskResponse>> getTaskById(@PathVariable String id) {
        log.debug("GET /tasks/{} - Fetching task", id);
        TaskResponse task = taskService.getTaskById(id);
        return ResponseEntity.ok(ApiResponse.success(task, AppConstants.TASK_RETRIEVED, HttpStatus.OK.value()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskResponse>> updateTask(
            @PathVariable String id, @Valid @RequestBody UpdateTaskRequest request) {
        log.info("PUT /tasks/{} - Updating task", id);
        TaskResponse task = taskService.updateTask(id, request);
        return ResponseEntity.ok(ApiResponse.success(task, AppConstants.TASK_UPDATED, HttpStatus.OK.value()));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<TaskResponse>> updateTaskStatus(
            @PathVariable String id, @Valid @RequestBody UpdateStatusRequest request) {
        log.info("PATCH /tasks/{}/status - Updating status", id);
        TaskResponse task = taskService.updateTaskStatus(id, request);
        return ResponseEntity.ok(ApiResponse.success(task, AppConstants.TASK_STATUS_UPDATED, HttpStatus.OK.value()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTask(@PathVariable String id) {
        log.info("DELETE /tasks/{} - Deleting task", id);
        taskService.deleteTask(id);
        return ResponseEntity.ok(ApiResponse.success(null, AppConstants.TASK_DELETED, HttpStatus.OK.value()));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<TaskStatsResponse>> getTaskStats() {
        log.debug("GET /tasks/stats - Fetching statistics");
        TaskStatsResponse stats = taskService.getTaskStats();
        return ResponseEntity.ok(ApiResponse.success(stats, AppConstants.TASK_STATS_RETRIEVED, HttpStatus.OK.value()));
    }
}
