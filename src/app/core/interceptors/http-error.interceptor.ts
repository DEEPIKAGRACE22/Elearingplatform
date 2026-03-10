import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 0) {
        return throwError(() => error);
      }

      const message = error.error?.message || `Request failed (${error.status}): ${error.statusText}`;

      snackBar.open(message, 'Dismiss', {
        duration: 4000,
        panelClass: ['snack-error']
      });

      return throwError(() => error);
    })
  );
};
