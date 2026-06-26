import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError, timeout } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { environment } from '../../../environments/environment';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const notification = inject(NotificationService);

  return next(req).pipe(
    timeout(environment.requestTimeout),
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred';

      if (error.status === 0) {
        message = 'Unable to connect to server. Please check your connection.';
      } else if (error.status === 404) {
        message = 'Resource not found';
      } else if (error.status === 400) {
        message = error.error?.message || 'Invalid request';
      } else if (error.status >= 500) {
        message = 'Server error. Please try again later.';
      }

      notification.showError(message);
      return throwError(() => error);
    })
  );
};
