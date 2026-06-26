package com.taskmanager.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.taskmanager.dto.*;
import com.taskmanager.exception.GlobalExceptionHandler;
import com.taskmanager.exception.TaskNotFoundException;
import com.taskmanager.service.TaskService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(TaskController.class)
@Import({GlobalExceptionHandler.class, TaskControllerTest.MockConfig.class})
class TaskControllerTest {

    static class MockConfig {
        @Bean
        public TaskService taskService() {
            return mock(TaskService.class);
        }
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private TaskService taskService;

    private TaskResponse createSampleResponse() {
        var response = new TaskResponse();
        response.setId("test-id");
        response.setName("Test Task");
        response.setDescription("Description");
        response.setStatus("TODO");
        response.setCreatedAt(Instant.now());
        response.setUpdatedAt(Instant.now());
        return response;
    }

    @Test
    @DisplayName("POST /tasks should create task and return 201")
    void createTask_success() throws Exception {
        var request = new CreateTaskRequest();
        request.setName("New Task");
        request.setDescription("Desc");

        when(taskService.createTask(any())).thenReturn(createSampleResponse());

        mockMvc.perform(post("/api/v1/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value("test-id"));
    }

    @Test
    @DisplayName("POST /tasks with blank name should return 400")
    void createTask_invalidName() throws Exception {
        var request = new CreateTaskRequest();
        request.setName("   ");

        mockMvc.perform(post("/api/v1/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("GET /tasks should return list")
    void getAllTasks_success() throws Exception {
        when(taskService.getAllTasks()).thenReturn(List.of(createSampleResponse()));

        mockMvc.perform(get("/api/v1/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].id").value("test-id"));
    }

    @Test
    @DisplayName("GET /tasks/{id} with invalid id should return 404")
    void getTaskById_notFound() throws Exception {
        when(taskService.getTaskById("missing")).thenThrow(new TaskNotFoundException("Task not found with id: missing"));

        mockMvc.perform(get("/api/v1/tasks/missing"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("PUT /tasks/{id} should update task")
    void updateTask_success() throws Exception {
        var request = new UpdateTaskRequest();
        request.setName("Updated Task");
        request.setStatus("IN_PROGRESS");

        when(taskService.updateTask(eq("test-id"), any())).thenReturn(createSampleResponse());

        mockMvc.perform(put("/api/v1/tasks/test-id")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("PATCH /tasks/{id}/status should update status")
    void updateTaskStatus_success() throws Exception {
        var request = new UpdateStatusRequest();
        request.setStatus("DONE");

        when(taskService.updateTaskStatus(eq("test-id"), any())).thenReturn(createSampleResponse());

        mockMvc.perform(patch("/api/v1/tasks/test-id/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("DELETE /tasks/{id} should return 200")
    void deleteTask_success() throws Exception {
        mockMvc.perform(delete("/api/v1/tasks/test-id"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @DisplayName("DELETE /tasks/{id} non-existing should return 404")
    void deleteTask_notFound() throws Exception {
        doThrow(new TaskNotFoundException("Task not found with id: missing"))
                .when(taskService).deleteTask("missing");

        mockMvc.perform(delete("/api/v1/tasks/missing"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    @DisplayName("GET /tasks/stats should return statistics")
    void getTaskStats_success() throws Exception {
        var stats = new TaskStatsResponse();
        stats.setTotal(5);
        stats.setTodo(2);
        stats.setInProgress(1);
        stats.setDone(2);
        stats.setCompletionPercentage(40.0);

        when(taskService.getTaskStats()).thenReturn(stats);

        mockMvc.perform(get("/api/v1/tasks/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.total").value(5))
                .andExpect(jsonPath("$.data.completionPercentage").value(40.0));
    }

    @Test
    @DisplayName("POST /tasks with malformed JSON should return 400")
    void createTask_malformedJson() throws Exception {
        mockMvc.perform(post("/api/v1/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid json}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));
    }
}
