package com.taskmanager.config;

import com.taskmanager.model.Task;
import com.taskmanager.model.TaskStatus;
import com.taskmanager.repository.TaskRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final TaskRepository taskRepository;

    public DataSeeder(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Override
    public void run(String... args) {
        var task1 = new Task();
        task1.setName("Set up project structure");
        task1.setDescription("Initialize Angular frontend and Spring Boot backend");
        task1.setStatus(TaskStatus.DONE);

        var task2 = new Task();
        task2.setName("Implement REST APIs");
        task2.setDescription("Create CRUD endpoints for task management");
        task2.setStatus(TaskStatus.IN_PROGRESS);

        var task3 = new Task();
        task3.setName("Add form validation");
        task3.setDescription("Implement client and server side validation");
        task3.setStatus(TaskStatus.TODO);

        var task4 = new Task();
        task4.setName("Write unit tests");
        task4.setDescription("Add tests for services and controllers");
        task4.setStatus(TaskStatus.TODO);

        var task5 = new Task();
        task5.setName("Deploy application");
        task5.setDescription("Deploy to cloud platform");
        task5.setStatus(TaskStatus.TODO);

        taskRepository.save(task1);
        taskRepository.save(task2);
        taskRepository.save(task3);
        taskRepository.save(task4);
        taskRepository.save(task5);
    }
}
