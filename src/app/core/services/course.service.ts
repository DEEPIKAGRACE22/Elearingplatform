import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, of, throwError, timeout } from 'rxjs';
import { Course } from '../../models/course';
import { Instructor } from '../../models/instructor';
import { LocalFallbackService } from './local-fallback.service';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private readonly apiUrl = 'http://localhost:3000';

  constructor(
    private readonly http: HttpClient,
    private readonly localFallback: LocalFallbackService
  ) {}

  getCourses(): Observable<Course[]> {
    return this.http.get<Course[]>(`${this.apiUrl}/courses`).pipe(
      timeout(2000),
      catchError((error) => {
        if (this.shouldUseOfflineFallback(error)) {
          return of(this.localFallback.getCourses());
        }

        return throwError(() => error);
      })
    );
  }

  getCourseById(id: number | string): Observable<Course> {
    return this.http.get<Course>(`${this.apiUrl}/courses/${id}`).pipe(
      timeout(2000),
      catchError((error) => {
        if (this.shouldUseOfflineFallback(error)) {
          const course = this.localFallback.getCourseById(id);
          if (course) {
            return of(course);
          }
        }

        return throwError(() => error);
      })
    );
  }

  getInstructors(): Observable<Instructor[]> {
    return this.http.get<Instructor[]>(`${this.apiUrl}/instructors`).pipe(
      timeout(2000),
      catchError((error) => {
        if (this.shouldUseOfflineFallback(error)) {
          return of(this.localFallback.getInstructors());
        }

        return throwError(() => error);
      })
    );
  }

  getInstructorById(id: number | string): Observable<Instructor> {
    return this.http.get<Instructor>(`${this.apiUrl}/instructors/${id}`).pipe(
      timeout(2000),
      catchError((error) => {
        if (this.shouldUseOfflineFallback(error)) {
          const instructor = this.localFallback.getInstructorById(id);
          if (instructor) {
            return of(instructor);
          }
        }

        return throwError(() => error);
      })
    );
  }

  private shouldUseOfflineFallback(error: unknown): boolean {
    const httpError = error as { status?: number; name?: string };
    return httpError.status === 0 || httpError.name === 'TimeoutError';
  }
}
