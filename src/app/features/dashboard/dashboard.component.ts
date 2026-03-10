import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { forkJoin, merge, of, switchMap } from 'rxjs';
import { CourseService } from '../../core/services/course.service';
import { EnrollmentService } from '../../core/services/enrollment.service';
import { UserService } from '../../core/services/user.service';

interface DashboardRow {
  courseId: number;
  course: string;
  instructor: string;
  progress: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatTableModule, MatProgressBarModule, MatButtonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  displayedColumns = ['course', 'instructor', 'progress', 'action'];
  rows: DashboardRow[] = [];

  constructor(
    private readonly enrollmentService: EnrollmentService,
    private readonly courseService: CourseService,
    private readonly userService: UserService
  ) {}

  ngOnInit(): void {
    const studentId = this.userService.getCurrentStudent()?.id ?? 1;

    merge(of(null), this.enrollmentService.enrollmentUpdated$)
      .pipe(
        switchMap(() =>
          forkJoin({
            enrollments: this.enrollmentService.getEnrollments(studentId),
            courses: this.courseService.getCourses(),
            instructors: this.courseService.getInstructors()
          })
        ),
        takeUntilDestroyed()
      )
      .subscribe(({ enrollments, courses, instructors }) => {
        this.rows = enrollments.map((enrollment) => {
          const course = courses.find((c) => Number(c.id) === Number(enrollment.courseId));
          const instructor = instructors.find((i) => Number(i.id) === Number(course?.instructorId));

          return {
            courseId: Number(course?.id ?? 0),
            course: course?.title ?? 'Unknown Course',
            instructor: instructor?.name ?? 'Unknown Instructor',
            progress: enrollment.progress
          };
        });
      });
  }
}
