import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const snackBar = inject(MatSnackBar);
  const isAuthenticated = !!localStorage.getItem('currentStudent');

  if (isAuthenticated) {
    return true;
  }

  snackBar.open('Please login to access your dashboard.', 'Close', {
    duration: 3000,
    panelClass: ['snack-error']
  });
  return router.createUrlTree(['/login']);
};
