package com.taskmanager.service;

import com.taskmanager.dto.*;
import com.taskmanager.exception.TaskNotFoundException;
import com.taskmanager.mapper.TaskMapper;
import com.taskmanager.model.Task;
import com.taskmanager.model.TaskStatus;
import com.taskmanager.repository.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceImplTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private TaskMapper taskMapper;

    @InjectMocks
    private TaskServiceImpl taskService;

    private Task sampleTask;
    private TaskResponse sampleResponse;

    @BeforeEach
    void setUp() {
        sampleTask = new Task();
        sampleTask.setId("test-id");
        sampleTask.setName("Test Task");
        sampleTask.setDescription("Test Description");
        sampleTask.setStatus(TaskStatus.TODO);
        sampleTask.setCreatedAt(Instant.now());
        sampleTask.setUpdatedAt(Instant.now());

        sampleResponse = new TaskResponse();
        sampleResponse.setId("test-id");
        sampleResponse.setName("Test Task");
        sampleResponse.setDescription("Test Description");
        sampleResponse.setStatus("TODO");
    }

    @Test
    @DisplayName("createTask should save and return response")
    void createTask_success() {
        var request = new CreateTaskRequest();
        request.setName("New Task");

        when(taskMapper.toEntity(request)).thenReturn(sampleTask);
        when(taskRepository.save(sampleTask)).thenReturn(sampleTask);
        when(taskMapper.toResponse(sampleTask)).thenReturn(sampleResponse);

        TaskResponse result = taskService.createTask(request);

        assertNotNull(result);
        assertEquals("test-id", result.getId());
        verify(taskRepository).save(sampleTask);
    }

    @Test
    @DisplayName("getTaskById should return task when found")
    void getTaskById_found() {
        when(taskRepository.findById("test-id")).thenReturn(Optional.of(sampleTask));
        when(taskMapper.toResponse(sampleTask)).thenReturn(sampleResponse);

        TaskResponse result = taskService.getTaskById("test-id");

        assertEquals("Test Task", result.getName());
    }

    @Test
    @DisplayName("getTaskById should throw when not found")
    void getTaskById_notFound() {
        when(taskRepository.findById("missing")).thenReturn(Optional.empty());

        assertThrows(TaskNotFoundException.class, () -> taskService.getTaskById("missing"));
    }

    @Test
    @DisplayName("getAllTasks should return mapped list")
    void getAllTasks_success() {
        when(taskRepository.findAll()).thenReturn(List.of(sampleTask));
        when(taskMapper.toResponse(sampleTask)).thenReturn(sampleResponse);

        List<TaskResponse> result = taskService.getAllTasks();

        assertEquals(1, result.size());
        assertEquals("Test Task", result.get(0).getName());
    }

    @Test
    @DisplayName("getAllTasks should return empty list when no tasks")
    void getAllTasks_empty() {
        when(taskRepository.findAll()).thenReturn(List.of());

        List<TaskResponse> result = taskService.getAllTasks();

        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("updateTask should update and return response")
    void updateTask_success() {
        var request = new UpdateTaskRequest();
        request.setName("Updated");
        request.setStatus("IN_PROGRESS");

        when(taskRepository.findById("test-id")).thenReturn(Optional.of(sampleTask));
        when(taskRepository.save(any(Task.class))).thenReturn(sampleTask);
        when(taskMapper.toResponse(sampleTask)).thenReturn(sampleResponse);

        TaskResponse result = taskService.updateTask("test-id", request);

        assertNotNull(result);
        verify(taskMapper).updateEntity(eq(sampleTask), eq(request));
        verify(taskRepository).save(sampleTask);
    }

    @Test
    @DisplayName("updateTask should throw when task not found")
    void updateTask_notFound() {
        var request = new UpdateTaskRequest();
        request.setName("Updated");

        when(taskRepository.findById("missing")).thenReturn(Optional.empty());

        assertThrows(TaskNotFoundException.class, () -> taskService.updateTask("missing", request));
    }

    @Test
    @DisplayName("updateTaskStatus should update status")
    void updateTaskStatus_success() {
        var request = new UpdateStatusRequest();
        request.setStatus("DONE");

        when(taskRepository.findById("test-id")).thenReturn(Optional.of(sampleTask));
        when(taskRepository.save(any(Task.class))).thenReturn(sampleTask);
        when(taskMapper.toResponse(sampleTask)).thenReturn(sampleResponse);

        TaskResponse result = taskService.updateTaskStatus("test-id", request);

        assertNotNull(result);
        assertEquals(TaskStatus.DONE, sampleTask.getStatus());
    }

    @Test
    @DisplayName("deleteTask should delete when exists")
    void deleteTask_success() {
        when(taskRepository.existsById("test-id")).thenReturn(true);

        taskService.deleteTask("test-id");

        verify(taskRepository).deleteById("test-id");
    }

    @Test
    @DisplayName("deleteTask should throw when not exists")
    void deleteTask_notFound() {
        when(taskRepository.existsById("missing")).thenReturn(false);

        assertThrows(TaskNotFoundException.class, () -> taskService.deleteTask("missing"));
    }

    @Test
    @DisplayName("getTaskStats should calculate statistics correctly")
    void getTaskStats_success() {
        when(taskRepository.count()).thenReturn(10L);
        when(taskRepository.countByStatus(TaskStatus.TODO)).thenReturn(3L);
        when(taskRepository.countByStatus(TaskStatus.IN_PROGRESS)).thenReturn(4L);
        when(taskRepository.countByStatus(TaskStatus.DONE)).thenReturn(3L);

        TaskStatsResponse stats = taskService.getTaskStats();

        assertEquals(10, stats.getTotal());
        assertEquals(3, stats.getTodo());
        assertEquals(4, stats.getInProgress());
        assertEquals(3, stats.getDone());
        assertEquals(30.0, stats.getCompletionPercentage());
    }

    @Test
    @DisplayName("getTaskStats should handle zero tasks")
    void getTaskStats_empty() {
        when(taskRepository.count()).thenReturn(0L);
        when(taskRepository.countByStatus(any())).thenReturn(0L);

        TaskStatsResponse stats = taskService.getTaskStats();

        assertEquals(0, stats.getTotal());
        assertEquals(0.0, stats.getCompletionPercentage());
    }
}
