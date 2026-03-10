import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CourseService } from '../../core/services/course.service';
import { Course } from '../../models/course';
import { Instructor } from '../../models/instructor';
import { HighlightTrendingDirective } from '../../shared/directives/highlight-trending.directive';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    HighlightTrendingDirective
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  searchTerm = '';
  courses: Course[] = [];
  instructors: Instructor[] = [];

  constructor(
    private readonly courseService: CourseService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    forkJoin({
      courses: this.courseService.getCourses(),
      instructors: this.courseService.getInstructors()
    }).subscribe(({ courses, instructors }) => {
      this.courses = courses;
      this.instructors = instructors;
    });
  }

  get featuredCourses(): Course[] {
    return this.courses.slice(0, 4);
  }

  get spotlightInstructor(): Instructor | undefined {
    return this.instructors[0];
  }

  searchCourses(): void {
    this.router.navigate(['/courses'], {
      queryParams: { q: this.searchTerm || null }
    });
  }

  getInstructorName(instructorId: number | string): string {
    return this.instructors.find((i) => Number(i.id) === Number(instructorId))?.name ?? 'Instructor';
  }
}
