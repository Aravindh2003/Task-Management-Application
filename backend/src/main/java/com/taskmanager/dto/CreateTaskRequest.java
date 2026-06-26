package com.taskmanager.dto;

import com.taskmanager.constant.AppConstants;
import com.taskmanager.validation.NotBlankTrimmed;
import jakarta.validation.constraints.Size;

public class CreateTaskRequest {

    @NotBlankTrimmed
    @Size(min = AppConstants.TASK_NAME_MIN_LENGTH, max = AppConstants.TASK_NAME_MAX_LENGTH,
          message = "Task name must be between {min} and {max} characters")
    private String name;

    @Size(max = AppConstants.TASK_DESCRIPTION_MAX_LENGTH,
          message = "Description must not exceed {max} characters")
    private String description;

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
