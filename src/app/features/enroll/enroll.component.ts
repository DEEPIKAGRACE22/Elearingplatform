import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { CourseService } from '../../core/services/course.service';
import { EnrollmentService } from '../../core/services/enrollment.service';
import { UserService } from '../../core/services/user.service';
import { Course } from '../../models/course';
import { EnrollmentSuccessDialogComponent } from './enrollment-success-dialog.component';

@Component({
  selector: 'app-enroll',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './enroll.component.html',
  styleUrl: './enroll.component.scss'
})
export class EnrollComponent implements OnInit {
  course?: Course;
  courseId = 0;
  form: FormGroup;

  constructor(
    private readonly fb: FormBuilder,
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly courseService: CourseService,
    private readonly enrollmentService: EnrollmentService,
    private readonly userService: UserService,
    private readonly dialog: MatDialog,
    private readonly snackBar: MatSnackBar
  ) {
    this.form = this.createForm();
  }

  private createForm() {
    return this.fb.group({
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]]
    });
  }

  ngOnInit(): void {
    this.courseId = Number(this.route.snapshot.paramMap.get('id'));
    this.courseService.getCourseById(this.courseId).subscribe((course) => {
      this.course = course;
    });

    const student = this.userService.getCurrentStudent();
    if (!student) {
      this.router.navigate(['/login']);
      return;
    }

    if (student) {
      this.form.patchValue({
        name: student.name,
        email: student.email
      });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const student = this.userService.getCurrentStudent();
    if (!student) {
      this.router.navigate(['/login']);
      return;
    }

    this.enrollmentService.isCourseEnrolled(student.id, this.courseId).subscribe((alreadyEnrolled) => {
      if (alreadyEnrolled) {
        this.snackBar.open('You are already enrolled in this course.', 'Close', {
          duration: 3000
        });
        this.router.navigate(['/dashboard']);
        return;
      }

      this.enrollmentService.enrollStudent(this.courseId, student.id).subscribe(() => {
        this.enrollmentService.notifyEnrollmentUpdated();
        this.dialog.open(EnrollmentSuccessDialogComponent);
        this.router.navigate(['/dashboard']);
      });
    });
  }
}
