package com.taskmanager.repository;

import com.taskmanager.model.Task;
import com.taskmanager.model.TaskStatus;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.CopyOnWriteArrayList;

@Repository
public class InMemoryTaskRepository implements TaskRepository {

    private final List<Task> tasks = new CopyOnWriteArrayList<>();

    @Override
    public Task save(Task task) {
        Optional<Task> existing = findById(task.getId());
        existing.ifPresent(tasks::remove);
        tasks.add(task);
        return task;
    }

    @Override
    public Optional<Task> findById(String id) {
        return tasks.stream()
                .filter(task -> task.getId().equals(id))
                .findFirst();
    }

    @Override
    public List<Task> findAll() {
        return List.copyOf(tasks);
    }

    @Override
    public void deleteById(String id) {
        tasks.removeIf(task -> task.getId().equals(id));
    }

    @Override
    public boolean existsById(String id) {
        return tasks.stream().anyMatch(task -> task.getId().equals(id));
    }

    @Override
    public long countByStatus(TaskStatus status) {
        return tasks.stream().filter(task -> task.getStatus() == status).count();
    }

    @Override
    public long count() {
        return tasks.size();
    }
}
