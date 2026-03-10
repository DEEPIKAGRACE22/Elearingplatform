import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { CourseService } from '../../core/services/course.service';
import { Course } from '../../models/course';
import { Instructor } from '../../models/instructor';
import { HighlightTrendingDirective } from '../../shared/directives/highlight-trending.directive';
import { CourseFilterPipe } from '../../shared/pipes/course-filter.pipe';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatIconModule,
    CourseFilterPipe,
    HighlightTrendingDirective
  ],
  templateUrl: './courses.component.html',
  styleUrl: './courses.component.scss'
})
export class CoursesComponent implements OnInit {
  courses: Course[] = [];
  instructors: Instructor[] = [];

  searchTerm = '';
  selectedCategory = 'All';
  selectedLevel = 'All';
  selectedDuration = 'All';
  selectedPrice = 'All';

  categories = ['All', 'Web Development', 'Data Science', 'Cloud', 'Business', 'Design'];
  levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  durations = ['All', '4 weeks', '6 weeks', '8 weeks', '10 weeks', '12 weeks'];
  prices = ['All', 'Budget (<$60)', 'Standard ($60-$90)', 'Premium (>$90)'];

  constructor(
    private readonly courseService: CourseService,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.searchTerm = params.get('q') ?? '';
    });

    forkJoin({
      courses: this.courseService.getCourses(),
      instructors: this.courseService.getInstructors()
    }).subscribe(({ courses, instructors }) => {
      this.courses = courses;
      this.instructors = instructors;
    });
  }

  getInstructorName(id: number | string): string {
    return this.instructors.find((ins) => Number(ins.id) === Number(id))?.name ?? 'Instructor';
  }
}
