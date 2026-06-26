import { Component, OnInit, ChangeDetectionStrategy, DestroyRef, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TaskStateService } from '@core/services/task-state.service';
import { Task } from '@core/models/task.model';
import { VALIDATION, TASK_STATUS_LABELS } from '@core/constants/app.constants';

@Component({
  selector: 'app-task-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, ReactiveFormsModule,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule
  ],
  template: `
    <div class="page-header">
      <h1 class="page-title">{{ isEditMode ? 'Edit Task' : 'Create New Task' }}</h1>
    </div>

    <div class="form-container">
      <div class="form-card">
        <div class="form-header">
          <div class="form-icon" [class.edit-mode]="isEditMode">
            <mat-icon>{{ isEditMode ? 'edit_note' : 'add_task' }}</mat-icon>
          </div>
          <p class="form-subtitle">{{ isEditMode ? 'Update the task details below' : 'Fill in the details to create a new task' }}</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" (keydown.control.enter)="onSubmit()">
          <div class="form-field">
            <label class="field-label">Task Name <span class="required">*</span></label>
            <input class="field-input" formControlName="name" #nameInput
                   [maxlength]="maxNameLength" placeholder="What needs to be done?">
            <div class="field-footer">
              @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
                <span class="field-error">Task name is required</span>
              } @else if (form.get('name')?.hasError('minlength') && form.get('name')?.touched) {
                <span class="field-error">Minimum {{ minNameLength }} characters required</span>
              } @else if (form.get('name')?.hasError('whitespace') && form.get('name')?.touched) {
                <span class="field-error">Name cannot be only whitespace</span>
              } @else {
                <span class="field-hint"></span>
              }
              <span class="char-count">{{ form.get('name')?.value?.length || 0 }}/{{ maxNameLength }}</span>
            </div>
          </div>

          <div class="form-field">
            <label class="field-label">Description</label>
            <textarea class="field-input field-textarea" formControlName="description" rows="4"
                      [maxlength]="maxDescLength" placeholder="Add some details (optional)"></textarea>
            <div class="field-footer">
              <span class="field-hint"></span>
              <span class="char-count">{{ form.get('description')?.value?.length || 0 }}/{{ maxDescLength }}</span>
            </div>
          </div>

          @if (isEditMode) {
            <div class="form-field">
              <label class="field-label">Status</label>
              <select class="field-input field-select" formControlName="status">
                @for (status of statusOptions; track status.value) {
                  <option [value]="status.value">{{ status.label }}</option>
                }
              </select>
            </div>
          }

          <div class="form-actions">
            <button type="button" class="btn btn-secondary" (click)="onCancel()">Cancel</button>
            <button type="submit" class="btn btn-primary" [disabled]="form.invalid || submitting">
              @if (submitting) {
                <mat-spinner diameter="18"></mat-spinner>
              } @else {
                <mat-icon>{{ isEditMode ? 'save' : 'add' }}</mat-icon>
              }
              {{ isEditMode ? 'Save Changes' : 'Create Task' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .form-container {
      max-width: 580px;
    }

    .form-card {
      background: var(--bg-card);
      border-radius: 20px;
      padding: 36px;
      border: 1px solid var(--border);
      box-shadow: var(--shadow-sm);
    }

    .form-header {
      text-align: center;
      margin-bottom: 32px;
    }

    .form-icon {
      width: 64px;
      height: 64px;
      border-radius: 20px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;

      mat-icon { color: white; font-size: 28px; width: 28px; height: 28px; }

      &.edit-mode {
        background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      }
    }

    .form-subtitle {
      color: var(--text-secondary);
      font-size: 14px;
      margin: 0;
    }

    .form-field {
      margin-bottom: 20px;
    }

    .field-label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 8px;
    }

    .required { color: var(--danger); }

    .field-input {
      width: 100%;
      padding: 14px 16px;
      border-radius: 12px;
      border: 1.5px solid var(--border);
      background: var(--bg-primary);
      color: var(--text-primary);
      font-size: 14px;
      font-family: inherit;
      outline: none;
      transition: all 0.2s ease;
      box-sizing: border-box;

      &:focus {
        border-color: var(--primary);
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
        background: var(--bg-card);
      }

      &::placeholder { color: var(--text-muted); }
    }

    .field-textarea {
      resize: vertical;
      min-height: 100px;
    }

    .field-select {
      appearance: none;
      cursor: pointer;
    }

    .field-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 6px;
      min-height: 20px;
    }

    .field-error {
      font-size: 12px;
      color: var(--danger);
      font-weight: 500;
    }

    .char-count {
      font-size: 11px;
      color: var(--text-muted);
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      margin-top: 28px;
      padding-top: 24px;
      border-top: 1px solid var(--border);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 12px 24px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all 0.2s ease;

      mat-icon { font-size: 18px; width: 18px; height: 18px; }
    }

    .btn-primary {
      background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
      color: white;
      box-shadow: 0 4px 14px rgba(99, 102, 241, 0.35);

      &:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 6px 20px rgba(99, 102, 241, 0.45);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        transform: none;
      }
    }

    .btn-secondary {
      background: var(--bg-primary);
      color: var(--text-secondary);
      border: 1px solid var(--border);

      &:hover { background: var(--border); color: var(--text-primary); }
    }
  `]
})
export class TaskFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskState = inject(TaskStateService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('nameInput') nameInput!: ElementRef<HTMLInputElement>;

  form!: FormGroup;
  isEditMode = false;
  submitting = false;
  taskId: string | null = null;

  readonly minNameLength = VALIDATION.TASK_NAME_MIN;
  readonly maxNameLength = VALIDATION.TASK_NAME_MAX;
  readonly maxDescLength = VALIDATION.TASK_DESCRIPTION_MAX;
  readonly statusOptions = Object.entries(TASK_STATUS_LABELS).map(([value, label]) => ({ value, label }));

  ngOnInit(): void {
    this.initForm();
    this.taskId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.taskId;

    if (this.isEditMode && this.taskId) {
      this.loadTask(this.taskId);
    }

    setTimeout(() => this.nameInput?.nativeElement?.focus(), 100);
  }

  private initForm(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(this.minNameLength), Validators.maxLength(this.maxNameLength), this.whitespaceValidator]],
      description: ['', [Validators.maxLength(this.maxDescLength)]],
      status: ['TODO']
    });
  }

  private loadTask(id: string): void {
    this.taskState.getTaskById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (task: Task) => {
          this.form.patchValue({
            name: task.name,
            description: task.description || '',
            status: task.status
          });
        },
        error: () => this.router.navigate(['/tasks'])
      });
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const { name, description, status } = this.form.value;

    const operation$ = this.isEditMode
      ? this.taskState.updateTask(this.taskId!, { name: name.trim(), description: description?.trim() || undefined, status })
      : this.taskState.createTask({ name: name.trim(), description: description?.trim() || undefined });

    operation$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => this.router.navigate(['/tasks']),
      error: () => { this.submitting = false; }
    });
  }

  onCancel(): void {
    this.router.navigate(['/tasks']);
  }

  private whitespaceValidator(control: { value: string }) {
    if (control.value && control.value.trim().length === 0) {
      return { whitespace: true };
    }
    return null;
  }
}
