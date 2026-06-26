import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="empty-state" role="status">
      <mat-icon>inbox</mat-icon>
      <ng-content select="[title]"></ng-content>
      <ng-content select="[subtitle]"></ng-content>
      <ng-content select="[action]"></ng-content>
    </div>
  `,
  styles: [`
    .empty-state {
      text-align: center;
      padding: 48px 24px;
      color: var(--text-secondary);
      mat-icon { font-size: 64px; width: 64px; height: 64px; color: var(--text-muted); margin-bottom: 16px; }
    }
  `]
})
export class EmptyStateComponent {}
