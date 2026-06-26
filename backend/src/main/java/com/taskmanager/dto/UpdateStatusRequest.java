package com.taskmanager.dto;

import com.taskmanager.validation.ValidTaskStatus;
import jakarta.validation.constraints.NotNull;

public class UpdateStatusRequest {

    @NotNull(message = "Status is required")
    @ValidTaskStatus
    private String status;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
