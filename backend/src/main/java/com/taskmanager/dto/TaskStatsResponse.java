package com.taskmanager.dto;

public class TaskStatsResponse {

    private long total;
    private long todo;
    private long inProgress;
    private long done;
    private double completionPercentage;

    public long getTotal() { return total; }
    public void setTotal(long total) { this.total = total; }

    public long getTodo() { return todo; }
    public void setTodo(long todo) { this.todo = todo; }

    public long getInProgress() { return inProgress; }
    public void setInProgress(long inProgress) { this.inProgress = inProgress; }

    public long getDone() { return done; }
    public void setDone(long done) { this.done = done; }

    public double getCompletionPercentage() { return completionPercentage; }
    public void setCompletionPercentage(double completionPercentage) { this.completionPercentage = completionPercentage; }
}
