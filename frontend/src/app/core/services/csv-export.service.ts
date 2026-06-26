import { Injectable } from '@angular/core';
import { Task } from '@core/models/task.model';
import { TASK_STATUS_LABELS } from '@core/constants/app.constants';

@Injectable({ providedIn: 'root' })
export class CsvExportService {

  exportTasks(tasks: Task[]): void {
    const headers = ['Name', 'Description', 'Status', 'Created Date'];
    const rows = tasks.map(t => [
      this.escape(t.name),
      this.escape(t.description || ''),
      TASK_STATUS_LABELS[t.status],
      new Date(t.createdAt).toISOString().slice(0, 10).replace(/-/g, '/')
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `tasks_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  private escape(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }
}
