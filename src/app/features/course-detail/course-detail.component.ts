import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, of, switchMap, timeout } from 'rxjs';
import { CourseService } from '../../core/services/course.service';
import { EnrollmentService } from '../../core/services/enrollment.service';
import { LocalFallbackService } from '../../core/services/local-fallback.service';
import { UserService } from '../../core/services/user.service';
import { Course } from '../../models/course';
import { Enrollment } from '../../models/enrollment';
import { Instructor } from '../../models/instructor';

interface CourseModule {
  title: string;
  topics: string[];
}

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatDividerModule,
    MatExpansionModule,
    MatProgressBarModule
  ],
  templateUrl: './course-detail.component.html',
  styleUrl: './course-detail.component.scss'
})
export class CourseDetailComponent implements OnInit {
  course?: Course;
  instructor?: Instructor;

  isLoading = true;
  loadError = '';

  isEnrolled = false;
  isCheckingEnrollment = false;
  isSubmittingEnrollment = false;
  userProgress: number | null = null;
  enrolledDate = '';
  enrollError = '';

  courseContent: string[] = [];
  syllabus: string[] = [];
  modules: CourseModule[] = [];
  instructorLedDuration = '';

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly courseService: CourseService,
    private readonly enrollmentService: EnrollmentService,
    private readonly localFallback: LocalFallbackService,
    private readonly userService: UserService
  ) {}

  ngOnInit(): void {
    this.isLoading = true;
    this.loadError = '';

    this.route.paramMap.subscribe((params) => {
      const idValue = params.get('id');
      const courseId = Number(idValue);

      if (!idValue || Number.isNaN(courseId)) {
        this.isLoading = false;
        this.course = undefined;
        this.loadError = 'Invalid course id. Please choose a valid course from the list.';
        return;
      }

      // Render instantly from local data first to avoid a stuck loading screen.
      const localCourse = this.localFallback.getCourseById(courseId);
      if (localCourse) {
        this.applyCourseDetails(localCourse, this.localFallback.getInstructorById(localCourse.instructorId));
      }

      this.courseService
        .getCourseById(courseId)
        .pipe(
          timeout(5000),
          switchMap((course) =>
            forkJoin({
              course: of(course),
              instructor: this.courseService.getInstructorById(course.instructorId).pipe(
                timeout(5000),
                catchError(() => of(undefined))
              )
            })
          ),
          catchError(() =>
            of({ course: localCourse ?? null, instructor: localCourse ? this.localFallback.getInstructorById(localCourse.instructorId) : undefined })
          )
        )
        .subscribe(({ course, instructor }) => {
          this.isLoading = false;

          if (!course) {
            this.course = undefined;
            this.loadError = 'Course not found or unavailable right now. Please choose another course.';
            return;
          }

          this.applyCourseDetails(course, instructor);
        });
    });
  }

  private applyCourseDetails(course: Course, instructor?: Instructor): void {
    this.loadError = '';
    this.course = course;
    this.instructor = instructor;
    this.courseContent = this.buildCourseContent(course);
    this.syllabus = this.buildSyllabus(course);
    this.modules = this.buildModules(course);
    this.instructorLedDuration = course.duration;
    this.isLoading = false;

    try {
      this.loadUserProgress();
    } catch {
      this.isEnrolled = false;
      this.userProgress = null;
      this.enrolledDate = '';
    }
  }

  startEnrollment(): void {
    if (!this.course) {
      return;
    }

    if (!this.userService.getCurrentStudent()) {
      this.router.navigate(['/login'], {
        queryParams: { redirectTo: `/course/${this.course.id}` }
      });
      return;
    }

    if (this.isEnrolled) {
      this.router.navigate(['/dashboard']);
      return;
    }

    const student = this.userService.getCurrentStudent();
    if (!student) {
      return;
    }

    this.enrollError = '';
    this.isSubmittingEnrollment = true;
    this.enrollmentService.isCourseEnrolled(student.id, Number(this.course.id)).subscribe({
      next: (alreadyEnrolled) => {
        if (alreadyEnrolled) {
          this.isEnrolled = true;
          this.isSubmittingEnrollment = false;
          this.enrollmentService.notifyEnrollmentUpdated();
          this.router.navigate(['/dashboard']);
          return;
        }

        this.enrollmentService
          .enrollStudent(Number(this.course?.id), student.id)
          .pipe(catchError(() => of(null)))
          .subscribe({
            next: (enrollment) => {
              if (!enrollment) {
                this.enrollError = 'Unable to enroll right now. Please try again.';
                this.isSubmittingEnrollment = false;
                return;
              }

              this.isEnrolled = true;
              this.userProgress = enrollment.progress;
              this.enrolledDate = enrollment.enrolledDate;
              this.isSubmittingEnrollment = false;
              this.enrollmentService.notifyEnrollmentUpdated();
              this.router.navigate(['/dashboard']);
            },
            complete: () => {
              this.isSubmittingEnrollment = false;
            }
          });
      },
      error: () => {
        this.enrollError = 'Unable to verify enrollment status. Please retry.';
        this.isSubmittingEnrollment = false;
      }
    });
  }

  private loadUserProgress(): void {
    const student = this.userService.getCurrentStudent();
    if (!student || !this.course) {
      this.isEnrolled = false;
      this.userProgress = null;
      this.enrolledDate = '';
      return;
    }

    this.isCheckingEnrollment = true;
    this.enrollmentService
      .getEnrollments(student.id)
      .pipe(catchError(() => of([] as Enrollment[])))
      .subscribe({
        next: (enrollments) => {
          const matched = enrollments.find(
            (enrollment) => Number(enrollment.courseId) === Number(this.course?.id)
          );

          this.isEnrolled = !!matched;
          this.userProgress = matched?.progress ?? null;
          this.enrolledDate = matched?.enrolledDate ?? '';
        },
        error: () => {
          this.isEnrolled = false;
          this.userProgress = null;
          this.enrolledDate = '';
          this.isCheckingEnrollment = false;
        },
        complete: () => {
          this.isCheckingEnrollment = false;
        }
      });
  }

  private buildCourseContent(course: Course): string[] {
    const categoryOutcomes: Record<string, string[]> = {
      'Data Science': [
        'Data cleaning, feature engineering, and exploratory analysis with Python',
        'Supervised and unsupervised model building for business use-cases',
        'Model evaluation, experiment tracking, and deployment fundamentals'
      ],
      'Web Development': [
        'Component-based app architecture and API-driven development',
        'Routing, authentication, and scalable frontend/backend integration',
        'Performance tuning and deployment-ready project setup'
      ],
      Cloud: [
        'Cloud architecture design with compute, storage, and networking',
        'Secure identity, access control, and infrastructure best practices',
        'Observability, scaling, and cost optimization strategies'
      ],
      Design: [
        'User research, wireframing, and interaction design principles',
        'Design systems, accessibility, and visual hierarchy',
        'Prototype-to-product handoff for engineering teams'
      ],
      Business: [
        'Business metrics analysis and data-backed decision frameworks',
        'KPI dashboards and storytelling for stakeholder communication',
        'Campaign or strategy planning with measurable outcomes'
      ]
    };

    const outcomes = categoryOutcomes[course.category] ?? [
      'Core foundations, guided practice, and project-based learning',
      'Hands-on assignments with mentor feedback',
      'Final assessment and certificate guidance'
    ];

    return [`${course.level} track over ${course.duration}`, ...outcomes];
  }

  private buildModules(course: Course): CourseModule[] {
    const moduleByCategory: Record<string, CourseModule[]> = {
      'Data Science': [
        {
          title: 'Module 1: Python and Data Foundations',
          topics: ['Python essentials', 'NumPy arrays', 'Data cleaning with Pandas']
        },
        {
          title: 'Module 2: Analysis and Visualization',
          topics: ['EDA workflow', 'Data storytelling', 'Visualization best practices']
        },
        {
          title: 'Module 3: Machine Learning Workflow',
          topics: ['Model training', 'Evaluation metrics', 'Deployment basics']
        }
      ],
      'Web Development': [
        {
          title: 'Module 1: App Foundations',
          topics: ['Project setup', 'Component architecture', 'Type-safe coding patterns']
        },
        {
          title: 'Module 2: Feature Development',
          topics: ['Routing and guards', 'API integration', 'Auth and state handling']
        },
        {
          title: 'Module 3: Production Readiness',
          topics: ['Testing strategy', 'Performance optimization', 'Deployment pipeline']
        }
      ],
      Cloud: [
        {
          title: 'Module 1: Core Cloud Concepts',
          topics: ['Cloud service models', 'Identity and access', 'Networking principles']
        },
        {
          title: 'Module 2: Services and Security',
          topics: ['Compute and storage', 'Managed databases', 'Security hardening']
        },
        {
          title: 'Module 3: Scale and Operate',
          topics: ['Monitoring and alerts', 'Auto-scaling patterns', 'Cost control']
        }
      ],
      Design: [
        {
          title: 'Module 1: UX Discovery',
          topics: ['User research', 'Personas and journeys', 'Problem framing']
        },
        {
          title: 'Module 2: UI Systems',
          topics: ['Wireframes to prototypes', 'Visual language', 'Accessibility essentials']
        },
        {
          title: 'Module 3: Delivery',
          topics: ['Design handoff', 'Feedback loops', 'Iteration and validation']
        }
      ],
      Business: [
        {
          title: 'Module 1: Strategy Foundations',
          topics: ['Market analysis', 'Goal setting', 'Customer journey mapping']
        },
        {
          title: 'Module 2: Performance Tracking',
          topics: ['KPI design', 'Dashboard planning', 'Campaign optimization']
        },
        {
          title: 'Module 3: Growth Execution',
          topics: ['Experimentation', 'Reporting cadence', 'Stakeholder communication']
        }
      ]
    };

    return moduleByCategory[course.category] ?? [
      {
        title: 'Module 1: Foundations',
        topics: ['Concept walkthrough', 'Guided exercises', 'Knowledge checks']
      },
      {
        title: 'Module 2: Practical Application',
        topics: ['Hands-on project', 'Mentor feedback', 'Improvement iteration']
      },
      {
        title: 'Module 3: Completion',
        topics: ['Capstone review', 'Final assessment', 'Certificate readiness']
      }
    ];
  }

  private buildSyllabus(course: Course): string[] {
    switch (course.category) {
      case 'Data Science':
        return [
          'Week 1-2: Python fundamentals, NumPy, and data wrangling',
          'Week 3-4: Exploratory analysis and visualization with Pandas',
          'Week 5-7: Machine learning models and evaluation metrics',
          'Week 8+: Real-world capstone and model deployment basics'
        ];
      case 'Web Development':
        return [
          'Week 1-2: Core web foundations and project setup',
          'Week 3-4: Component architecture and state management',
          'Week 5-6: API integration, auth, and routing',
          'Week 7+: Production optimization and deployment'
        ];
      case 'Cloud':
        return [
          'Week 1-2: Cloud concepts, IAM, and networking basics',
          'Week 3-4: Compute, storage, and managed services',
          'Week 5-6: Monitoring, scaling, and cost optimization',
          'Week 7+: Hands-on deployment and architecture review'
        ];
      default:
        return [
          'Week 1: Foundations and orientation',
          'Week 2-3: Guided practical exercises',
          'Week 4-5: Real-world assignments and feedback',
          'Final Week: Assessment and completion certificate'
        ];
    }
  }

  protected trackByModuleTitle(_index: number, item: CourseModule): string {
    return item.title;
  }
}
