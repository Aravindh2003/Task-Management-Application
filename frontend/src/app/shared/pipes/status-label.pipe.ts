import { Pipe, PipeTransform } from '@angular/core';
import { TASK_STATUS_LABELS } from '@core/constants/app.constants';

@Pipe({ name: 'statusLabel', standalone: true })
export class StatusLabelPipe implements PipeTransform {
  transform(status: string): string {
    return TASK_STATUS_LABELS[status] || status;
  }
}
