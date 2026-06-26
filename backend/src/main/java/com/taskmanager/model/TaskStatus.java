package com.taskmanager.model;

public enum TaskStatus {
    TODO,
    IN_PROGRESS,
    DONE;

    public static boolean isValid(String value) {
        if (value == null) return false;
        try {
            valueOf(value.toUpperCase());
            return true;
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
}
