package com.taskmanager.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = ValidTaskStatusValidator.class)
@Target({ElementType.FIELD})
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidTaskStatus {
    String message() default "Invalid task status. Allowed values: TODO, IN_PROGRESS, DONE";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
