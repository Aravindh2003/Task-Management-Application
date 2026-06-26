package com.taskmanager.repository;

import com.taskmanager.model.Task;
import com.taskmanager.model.TaskStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class InMemoryTaskRepositoryTest {

    private InMemoryTaskRepository repository;

    @BeforeEach
    void setUp() {
        repository = new InMemoryTaskRepository();
    }

    @Test
    @DisplayName("save should persist and return task")
    void save_success() {
        Task task = createTask("Task 1", TaskStatus.TODO);

        Task saved = repository.save(task);

        assertEquals(task.getId(), saved.getId());
        assertEquals(1, repository.count());
    }

    @Test
    @DisplayName("save should update existing task")
    void save_update() {
        Task task = createTask("Task 1", TaskStatus.TODO);
        repository.save(task);

        task.setName("Updated");
        repository.save(task);

        assertEquals(1, repository.count());
        assertEquals("Updated", repository.findById(task.getId()).orElseThrow().getName());
    }

    @Test
    @DisplayName("findById should return task when exists")
    void findById_found() {
        Task task = createTask("Task 1", TaskStatus.TODO);
        repository.save(task);

        Optional<Task> result = repository.findById(task.getId());

        assertTrue(result.isPresent());
        assertEquals("Task 1", result.get().getName());
    }

    @Test
    @DisplayName("findById should return empty when not exists")
    void findById_notFound() {
        Optional<Task> result = repository.findById("nonexistent");

        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("findAll should return all tasks")
    void findAll_success() {
        repository.save(createTask("Task 1", TaskStatus.TODO));
        repository.save(createTask("Task 2", TaskStatus.DONE));

        assertEquals(2, repository.findAll().size());
    }

    @Test
    @DisplayName("deleteById should remove task")
    void deleteById_success() {
        Task task = createTask("Task 1", TaskStatus.TODO);
        repository.save(task);

        repository.deleteById(task.getId());

        assertEquals(0, repository.count());
    }

    @Test
    @DisplayName("existsById should return true when exists")
    void existsById_true() {
        Task task = createTask("Task 1", TaskStatus.TODO);
        repository.save(task);

        assertTrue(repository.existsById(task.getId()));
    }

    @Test
    @DisplayName("existsById should return false when not exists")
    void existsById_false() {
        assertFalse(repository.existsById("nonexistent"));
    }

    @Test
    @DisplayName("countByStatus should count correctly")
    void countByStatus_success() {
        repository.save(createTask("T1", TaskStatus.TODO));
        repository.save(createTask("T2", TaskStatus.TODO));
        repository.save(createTask("T3", TaskStatus.DONE));

        assertEquals(2, repository.countByStatus(TaskStatus.TODO));
        assertEquals(1, repository.countByStatus(TaskStatus.DONE));
        assertEquals(0, repository.countByStatus(TaskStatus.IN_PROGRESS));
    }

    private Task createTask(String name, TaskStatus status) {
        Task task = new Task();
        task.setName(name);
        task.setStatus(status);
        return task;
    }
}
