package com.taskmanager.dto;

import com.taskmanager.constant.AppConstants;
import com.taskmanager.validation.NotBlankTrimmed;
import com.taskmanager.validation.ValidTaskStatus;
import jakarta.validation.constraints.Size;

public class UpdateTaskRequest {

    @NotBlankTrimmed
    @Size(min = AppConstants.TASK_NAME_MIN_LENGTH, max = AppConstants.TASK_NAME_MAX_LENGTH,
          message = "Task name must be between {min} and {max} characters")
    private String name;

    @Size(max = AppConstants.TASK_DESCRIPTION_MAX_LENGTH,
          message = "Description must not exceed {max} characters")
    private String description;

    @ValidTaskStatus
    private String status;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
