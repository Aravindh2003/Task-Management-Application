package com.taskmanager.constant;

public final class AppConstants {

    private AppConstants() {}

    public static final String API_BASE_PATH = "/api/v1";
    public static final String TASKS_PATH = "/tasks";

    public static final int TASK_NAME_MIN_LENGTH = 3;
    public static final int TASK_NAME_MAX_LENGTH = 100;
    public static final int TASK_DESCRIPTION_MAX_LENGTH = 500;

    public static final String TASK_CREATED = "Task created successfully";
    public static final String TASK_UPDATED = "Task updated successfully";
    public static final String TASK_DELETED = "Task deleted successfully";
    public static final String TASK_RETRIEVED = "Task retrieved successfully";
    public static final String TASKS_RETRIEVED = "Tasks retrieved successfully";
    public static final String TASK_STATUS_UPDATED = "Task status updated successfully";
    public static final String TASK_STATS_RETRIEVED = "Task statistics retrieved successfully";
    public static final String TASK_NOT_FOUND = "Task not found with id: %s";
}
