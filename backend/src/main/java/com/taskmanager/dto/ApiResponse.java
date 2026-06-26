package com.taskmanager.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

    private boolean success;
    private String message;
    private Instant timestamp;
    private T data;
    private List<String> errors;
    private int status;

    private ApiResponse() {
        this.timestamp = Instant.now();
    }

    public static <T> ApiResponse<T> success(T data, String message, int status) {
        var response = new ApiResponse<T>();
        response.success = true;
        response.message = message;
        response.data = data;
        response.status = status;
        return response;
    }

    public static <T> ApiResponse<T> error(String message, List<String> errors, int status) {
        var response = new ApiResponse<T>();
        response.success = false;
        response.message = message;
        response.errors = errors;
        response.status = status;
        return response;
    }

    public boolean isSuccess() { return success; }
    public String getMessage() { return message; }
    public Instant getTimestamp() { return timestamp; }
    public T getData() { return data; }
    public List<String> getErrors() { return errors; }
    public int getStatus() { return status; }
}
