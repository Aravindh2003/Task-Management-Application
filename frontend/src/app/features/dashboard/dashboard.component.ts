import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TaskStateService } from '@core/services/task-state.service';
import { TaskStats } from '@core/models/task.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="page-header">
      <h1 class="page-title">Dashboard</h1>
    </div>

    @if (loading$ | async) {
      <div class="stats-grid">
        @for (i of [1,2,3,4]; track i) {
          <div class="skeleton" style="height: 140px; border-radius: 20px;"></div>
        }
      </div>
    } @else {
      @if (stats$ | async; as stats) {
        <div class="stats-grid">
          <div class="stat-card stat-total">
            <div class="stat-bg-shape"></div>
            <div class="stat-bg-shape shape-2"></div>
            <div class="stat-icon-container">
              <mat-icon>assignment</mat-icon>
            </div>
            <div class="stat-body">
              <span class="stat-number" [attr.data-value]="stats.total">{{ stats.total }}</span>
              <span class="stat-label">Total Tasks</span>
            </div>
          </div>

          <div class="stat-card stat-pending">
            <div class="stat-bg-shape"></div>
            <div class="stat-bg-shape shape-2"></div>
            <div class="stat-icon-container">
              <mat-icon>schedule</mat-icon>
            </div>
            <div class="stat-body">
              <span class="stat-number">{{ stats.todo }}</span>
              <span class="stat-label">Pending</span>
            </div>
          </div>

          <div class="stat-card stat-progress">
            <div class="stat-bg-shape"></div>
            <div class="stat-bg-shape shape-2"></div>
            <div class="stat-icon-container">
              <mat-icon>sync</mat-icon>
            </div>
            <div class="stat-body">
              <span class="stat-number">{{ stats.inProgress }}</span>
              <span class="stat-label">In Progress</span>
            </div>
          </div>

          <div class="stat-card stat-done">
            <div class="stat-bg-shape"></div>
            <div class="stat-bg-shape shape-2"></div>
            <div class="stat-icon-container">
              <mat-icon>verified</mat-icon>
            </div>
            <div class="stat-body">
              <span class="stat-number">{{ stats.done }}</span>
              <span class="stat-label">Completed</span>
            </div>
          </div>
        </div>

        <div class="progress-section">
          <div class="progress-card">
            <div class="progress-top">
              <div class="progress-info">
                <h3>Completion Rate</h3>
                <p>{{ stats.done }} of {{ stats.total }} tasks done</p>
              </div>
              <div class="progress-ring">
                <svg viewBox="0 0 36 36" class="circular-chart">
                  <path class="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                  <path class="circle-fill" [attr.stroke-dasharray]="stats.completionPercentage + ', 100'"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                </svg>
                <span class="ring-text">{{ stats.completionPercentage }}%</span>
              </div>
            </div>
            <div class="progress-bar-container">
              <div class="progress-bar-track">
                <div class="progress-bar-fill" [style.width.%]="stats.completionPercentage">
                  <div class="progress-bar-glow"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        @if (stats.total === 0) {
          <div class="empty-state">
            <div class="empty-icon-wrap">
              <mat-icon>rocket_launch</mat-icon>
            </div>
            <h3>Let's get started!</h3>
            <p>Create your first task and begin tracking your productivity</p>
            <a mat-raised-button color="primary" routerLink="/tasks/new">
              <mat-icon>add</mat-icon> Create First Task
            </a>
          </div>
        }
      }
    }
  `,
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }

    .stat-card {
      position: relative;
      border-radius: 22px;
      padding: 28px 24px;
      color: white;
      display: flex;
      align-items: center;
      gap: 18px;
      overflow: hidden;
      cursor: default;
      animation: fadeInUp 0.5s ease forwards;
      transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;

      &:nth-child(1) { animation-delay: 0s; }
      &:nth-child(2) { animation-delay: 0.08s; }
      &:nth-child(3) { animation-delay: 0.16s; }
      &:nth-child(4) { animation-delay: 0.24s; }

      &:hover {
        transform: translateY(-6px) scale(1.02);
        .stat-icon-container { transform: rotate(-8deg) scale(1.1); }
        .stat-bg-shape { transform: translate(10px, -10px) scale(1.2); }
      }
    }

    .stat-total {
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      box-shadow: 0 8px 24px rgba(99, 102, 241, 0.4);
      &:hover { box-shadow: 0 12px 36px rgba(99, 102, 241, 0.55); }
    }
    .stat-pending {
      background: linear-gradient(135deg, #f59e0b, #f97316);
      box-shadow: 0 8px 24px rgba(245, 158, 11, 0.4);
      &:hover { box-shadow: 0 12px 36px rgba(245, 158, 11, 0.55); }
    }
    .stat-progress {
      background: linear-gradient(135deg, #3b82f6, #06b6d4);
      box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4);
      &:hover { box-shadow: 0 12px 36px rgba(59, 130, 246, 0.55); }
    }
    .stat-done {
      background: linear-gradient(135deg, #10b981, #14b8a6);
      box-shadow: 0 8px 24px rgba(16, 185, 129, 0.4);
      &:hover { box-shadow: 0 12px 36px rgba(16, 185, 129, 0.55); }
    }

    .stat-bg-shape {
      position: absolute;
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.1);
      top: -30px;
      right: -20px;
      transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .shape-2 {
      width: 80px;
      height: 80px;
      top: auto;
      bottom: -20px;
      right: 40px;
      background: rgba(255, 255, 255, 0.06);
    }

    .stat-icon-container {
      width: 52px;
      height: 52px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
      mat-icon { font-size: 24px; width: 24px; height: 24px; }
    }

    .stat-body { display: flex; flex-direction: column; z-index: 1; }
    .stat-number {
      font-size: 34px;
      font-weight: 800;
      line-height: 1;
      letter-spacing: -1.5px;
    }
    .stat-label {
      font-size: 13px;
      font-weight: 500;
      opacity: 0.85;
      margin-top: 4px;
    }

    /* Progress Section */
    .progress-section {
      margin-bottom: 32px;
      animation: fadeInUp 0.5s ease 0.3s forwards;
    }

    .progress-card {
      background: var(--bg-card);
      border-radius: 22px;
      padding: 32px;
      border: 1px solid var(--border);
      box-shadow: var(--shadow-sm);
      transition: var(--transition);
      &:hover { box-shadow: var(--shadow-md); }
    }

    .progress-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .progress-info {
      h3 { margin: 0 0 4px; font-size: 18px; font-weight: 700; color: var(--text-primary); }
      p { margin: 0; font-size: 14px; color: var(--text-secondary); }
    }

    .progress-ring {
      position: relative;
      width: 72px;
      height: 72px;
    }

    .circular-chart {
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
    }

    .circle-bg {
      fill: none;
      stroke: var(--border);
      stroke-width: 3;
    }

    .circle-fill {
      fill: none;
      stroke: url(#gradient);
      stroke: var(--primary);
      stroke-width: 3;
      stroke-linecap: round;
      transition: stroke-dasharray 1s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .ring-text {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 16px;
      font-weight: 800;
      color: var(--primary);
    }

    .progress-bar-container { margin-top: 8px; }

    .progress-bar-track {
      height: 10px;
      background: var(--border);
      border-radius: 5px;
      overflow: hidden;
    }

    .progress-bar-fill {
      height: 100%;
      border-radius: 5px;
      background: linear-gradient(90deg, #6366f1, #8b5cf6, #a78bfa);
      background-size: 200% 100%;
      animation: gradientShift 3s ease infinite;
      transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
    }

    .progress-bar-glow {
      position: absolute;
      right: 0;
      top: -2px;
      bottom: -2px;
      width: 20px;
      background: rgba(255, 255, 255, 0.6);
      border-radius: 50%;
      filter: blur(4px);
    }

    @keyframes gradientShift {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .empty-state {
      animation: scaleIn 0.5s ease;
    }

    .empty-icon-wrap {
      width: 110px;
      height: 110px;
      border-radius: 50%;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 28px;
      box-shadow: 0 12px 32px rgba(99, 102, 241, 0.35);
      animation: float 3s ease-in-out infinite;
      mat-icon { font-size: 52px; width: 52px; height: 52px; color: white; }
    }

    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.9); }
      to { opacity: 1; transform: scale(1); }
    }

    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-8px); }
    }

    @media (max-width: 768px) {
      .stats-grid { grid-template-columns: repeat(2, 1fr); gap: 14px; }
      .stat-card { padding: 20px 16px; }
      .stat-number { font-size: 26px; }
      .stat-icon-container { width: 42px; height: 42px; }
      .progress-top { flex-direction: column; gap: 16px; align-items: flex-start; }
      .progress-ring { align-self: center; }
    }

    @media (max-width: 480px) {
      .stats-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class DashboardComponent implements OnInit {

  readonly stats$: Observable<TaskStats | null>;
  readonly loading$: Observable<boolean>;

  constructor(private readonly taskState: TaskStateService) {
    this.stats$ = this.taskState.stats$;
    this.loading$ = this.taskState.loading$;
  }

  ngOnInit(): void {
    this.taskState.loadStats();
    this.taskState.loadTasks();
  }
}
