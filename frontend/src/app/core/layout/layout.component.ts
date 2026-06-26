import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CommonModule } from '@angular/common';
import { LoadingSpinnerComponent } from '@shared/components/loading-spinner/loading-spinner.component';
import { ThemeService } from '@shared/services/theme.service';
import { TaskStateService } from '@core/services/task-state.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule, MatButtonModule, MatTooltipModule, CommonModule, LoadingSpinnerComponent],
  template: `
    <app-loading-spinner />
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-brand">
          <div class="brand-logo">
            <mat-icon>bolt</mat-icon>
          </div>
          <span class="brand-name">TaskFlow</span>
        </div>

        <nav class="nav-menu">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
            <div class="nav-icon"><mat-icon>space_dashboard</mat-icon></div>
            <span class="nav-text">Dashboard</span>
            <div class="nav-indicator"></div>
          </a>
          <a routerLink="/tasks" routerLinkActive="active" class="nav-link" [routerLinkActiveOptions]="{exact: true}">
            <div class="nav-icon"><mat-icon>checklist</mat-icon></div>
            <span class="nav-text">All Tasks</span>
            @if (taskCount > 0) {
              <span class="nav-badge">{{ taskCount }}</span>
            }
            <div class="nav-indicator"></div>
          </a>
          <a routerLink="/tasks/new" routerLinkActive="active" class="nav-link">
            <div class="nav-icon"><mat-icon>add_circle</mat-icon></div>
            <span class="nav-text">New Task</span>
            <div class="nav-indicator"></div>
          </a>
        </nav>

        <div class="sidebar-bottom">
          <button class="theme-toggle" (click)="themeService.toggle()" matTooltip="Toggle theme">
            <mat-icon>{{ themeService.isDarkMode() ? 'wb_sunny' : 'nightlight_round' }}</mat-icon>
            <span class="nav-text">{{ themeService.isDarkMode() ? 'Light Mode' : 'Dark Mode' }}</span>
          </button>
        </div>
      </aside>

      <main class="main-content">
        <div class="content-scroll">
          <ng-content />
        </div>
      </main>
    </div>
  `,
  styles: [`
    .app-shell {
      display: flex;
      height: 100vh;
      overflow: hidden;
    }

    .sidebar {
      width: 270px;
      background: linear-gradient(180deg, #1e1b4b 0%, #312e81 40%, #3730a3 100%);
      display: flex;
      flex-direction: column;
      padding: 28px 16px;
      flex-shrink: 0;
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: -50%;
        left: -50%;
        width: 200%;
        height: 200%;
        background: radial-gradient(ellipse at 20% 50%, rgba(139, 92, 246, 0.15), transparent 50%);
        pointer-events: none;
      }
    }

    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 8px 12px;
      margin-bottom: 40px;
      animation: slideInLeft 0.5s ease;
    }

    .brand-logo {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      background: linear-gradient(135deg, #818cf8, #6366f1);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);

      &:hover { transform: rotate(-10deg) scale(1.1); }
      mat-icon { color: white; font-size: 22px; width: 22px; height: 22px; }
    }

    .brand-name {
      font-size: 22px;
      font-weight: 800;
      color: white;
      letter-spacing: -0.5px;
    }

    .nav-menu {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 16px;
      border-radius: 14px;
      color: rgba(255, 255, 255, 0.6);
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      position: relative;
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: hidden;

      .nav-indicator {
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%) scaleY(0);
        width: 4px;
        height: 24px;
        border-radius: 0 4px 4px 0;
        background: #a5b4fc;
        transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      }

      &:hover {
        background: rgba(255, 255, 255, 0.08);
        color: white;
        transform: translateX(4px);
      }

      &.active {
        background: rgba(255, 255, 255, 0.12);
        color: white;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

        .nav-indicator { transform: translateY(-50%) scaleY(1); }
        .nav-icon {
          background: rgba(165, 180, 252, 0.2);
          mat-icon { color: #c7d2fe; }
        }
      }
    }

    .nav-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.25s ease;
      mat-icon { font-size: 20px; width: 20px; height: 20px; }
    }

    .nav-text { flex: 1; }

    .nav-badge {
      background: rgba(165, 180, 252, 0.25);
      color: #c7d2fe;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 10px;
      min-width: 20px;
      text-align: center;
    }

    .sidebar-bottom {
      padding-top: 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }

    .theme-toggle {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 16px;
      border-radius: 14px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.7);
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      transition: all 0.25s ease;

      mat-icon { font-size: 20px; width: 20px; height: 20px; }

      &:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
        border-color: rgba(255, 255, 255, 0.2);
        transform: translateX(4px);
      }
    }

    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: var(--bg-primary);
    }

    .content-scroll {
      flex: 1;
      overflow-y: auto;
      padding: 36px;
      animation: fadeIn 0.3s ease;
    }

    @keyframes slideInLeft {
      from { opacity: 0; transform: translateX(-16px); }
      to { opacity: 1; transform: translateX(0); }
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @media (max-width: 768px) {
      .sidebar { width: 72px; padding: 16px 8px; }
      .brand-name, .nav-text { display: none; }
      .sidebar-brand { justify-content: center; padding: 8px; margin-bottom: 24px; }
      .nav-link { justify-content: center; padding: 14px; }
      .theme-toggle { justify-content: center; .nav-text { display: none; } }
      .content-scroll { padding: 20px; }
    }
  `]
})
export class LayoutComponent implements OnInit {
  readonly themeService = inject(ThemeService);
  private readonly taskState = inject(TaskStateService);
  taskCount = 0;

  ngOnInit(): void {
    this.taskState.tasks$.subscribe(tasks => this.taskCount = tasks.length);
  }
}
