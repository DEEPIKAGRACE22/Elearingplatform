import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogActions, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';

@Component({
  selector: 'app-enrollment-success-dialog',
  standalone: true,
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatButtonModule],
  template: `
    <h2 mat-dialog-title>Enrollment Confirmed</h2>
    <mat-dialog-content>
      You have successfully enrolled in this course. Continue learning from your dashboard.
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-flat-button color="primary" mat-dialog-close>Great</button>
    </mat-dialog-actions>
  `
})
export class EnrollmentSuccessDialogComponent {}
