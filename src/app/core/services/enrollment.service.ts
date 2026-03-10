import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of, Subject, tap, throwError, timeout } from 'rxjs';
import { Enrollment } from '../../models/enrollment';
import { LocalFallbackService } from './local-fallback.service';

@Injectable({
  providedIn: 'root'
})
export class EnrollmentService {
  private readonly apiUrl = 'http://localhost:3000';
  private readonly enrollmentUpdatedSubject = new Subject<void>();
  readonly enrollmentUpdated$ = this.enrollmentUpdatedSubject.asObservable();

  constructor(
    private readonly http: HttpClient,
    private readonly localFallback: LocalFallbackService
  ) {}

  enrollStudent(courseId: number, studentId: number | string): Observable<Enrollment> {
    const payload: Omit<Enrollment, 'id'> = {
      studentId,
      courseId,
      progress: 0,
      enrolledDate: new Date().toISOString().split('T')[0]
    };

    return this.http.post<Enrollment>(`${this.apiUrl}/enrollments`, payload).pipe(
      timeout(2000),
      catchError((error) => {
        if (this.shouldUseOfflineFallback(error)) {
          const enrollments = this.localFallback.getEnrollments();
          const created: Enrollment = {
            id: this.localFallback.nextId(enrollments),
            ...payload
          };

          this.localFallback.saveEnrollments([...enrollments, created]);
          return of(created);
        }

        return throwError(() => error);
      }),
      tap((created) => {
        this.cacheEnrollment(created);
        this.enrollmentUpdatedSubject.next();
      })
    );
  }

  getEnrollments(studentId?: number | string): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(`${this.apiUrl}/enrollments`).pipe(
      timeout(2000),
      map((enrollments) => {
        if (studentId === undefined || studentId === null) {
          return enrollments;
        }

        return enrollments.filter((enrollment) => this.idsEqual(enrollment.studentId, studentId));
      }),
      catchError((error) => {
        if (this.shouldUseOfflineFallback(error)) {
          return of(this.localFallback.getEnrollments(studentId));
        }

        return throwError(() => error);
      })
    );
  }

  isCourseEnrolled(studentId: number | string, courseId: number): Observable<boolean> {
    return this.getEnrollments(studentId).pipe(
      map(
        (enrollments) =>
          enrollments.filter((enrollment) => this.idsEqual(enrollment.courseId, courseId)).length > 0
      )
    );
  }

  notifyEnrollmentUpdated(): void {
    this.enrollmentUpdatedSubject.next();
  }

  private cacheEnrollment(enrollment: Enrollment): void {
    const cached = this.localFallback.getEnrollments();
    const exists = cached.some((item) => Number(item.id) === Number(enrollment.id));

    if (exists) {
      return;
    }

    this.localFallback.saveEnrollments([...cached, enrollment]);
  }

  private shouldUseOfflineFallback(error: unknown): boolean {
    const httpError = error as { status?: number; name?: string };
    return httpError.status === 0 || httpError.name === 'TimeoutError';
  }

  private idsEqual(a: number | string, b: number | string): boolean {
    const aNum = Number(a);
    const bNum = Number(b);

    if (Number.isFinite(aNum) && Number.isFinite(bNum)) {
      return aNum === bNum;
    }

    return String(a).trim() === String(b).trim();
  }
}
