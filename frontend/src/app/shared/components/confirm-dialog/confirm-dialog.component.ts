import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

export interface ConfirmDialogData {
  title: string;
  message: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="dialog-container">
      <div class="dialog-icon">
        <mat-icon>warning_amber</mat-icon>
      </div>
      <h2 class="dialog-title">{{ data.title }}</h2>
      <p class="dialog-message">{{ data.message }}</p>
      <div class="dialog-actions">
        <button class="btn btn-cancel" (click)="dialogRef.close(false)">Cancel</button>
        <button class="btn btn-danger" (click)="dialogRef.close(true)">Delete</button>
      </div>
    </div>
  `,
  styles: [`
    .dialog-container {
      padding: 32px;
      text-align: center;
      max-width: 360px;
      background: var(--bg-card);
    }
    .dialog-icon {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--danger-bg);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      mat-icon { color: var(--danger); font-size: 32px; width: 32px; height: 32px; }
    }
    .dialog-title {
      font-size: 20px;
      font-weight: 700;
      margin: 0 0 8px;
      color: var(--text-primary);
    }
    .dialog-message {
      font-size: 14px;
      color: var(--text-secondary);
      margin: 0 0 28px;
      line-height: 1.5;
    }
    .dialog-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
    .btn {
      padding: 12px 28px;
      border-radius: 12px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all 0.2s ease;
    }
    .btn-cancel {
      background: var(--bg-primary);
      color: var(--text-secondary);
      border: 1px solid var(--border);
      &:hover { background: var(--border); color: var(--text-primary); }
    }
    .btn-danger {
      background: linear-gradient(135deg, #ef4444, #dc2626);
      color: white;
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.35);
      &:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(239, 68, 68, 0.45); }
    }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}
}
