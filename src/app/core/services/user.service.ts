import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, of, map, tap, throwError } from 'rxjs';
import { Student } from '../../models/student';
import { LocalFallbackService } from './local-fallback.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly apiUrl = 'http://localhost:3000';

  constructor(
    private readonly http: HttpClient,
    private readonly localFallback: LocalFallbackService
  ) {}

  login(email: string, password: string): Observable<Student | null> {
    return this.http
      .get<Student[]>(`${this.apiUrl}/students?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`)
      .pipe(
        catchError((error) => {
          if (error.status === 0) {
            const student = this.localFallback
              .getStudents()
              .find((item) => item.email === email && item.password === password);
            return of(student ? [student] : []);
          }

          return throwError(() => error);
        }),
        map((students) => students[0] ?? null),
        tap((student) => {
          if (student) {
            localStorage.setItem('currentStudent', JSON.stringify(student));
          }
        })
      );
  }

  register(student: Omit<Student, 'id'>): Observable<Student> {
    return this.http.post<Student>(`${this.apiUrl}/students`, student).pipe(
      catchError((error) => {
        if (error.status === 0) {
          const students = this.localFallback.getStudents();
          const created: Student = {
            id: this.localFallback.nextId(students),
            ...student
          };

          this.localFallback.saveStudents([...students, created]);
          return of(created);
        }

        return throwError(() => error);
      })
    );
  }

  getCurrentStudent(): Student | null {
    const student = localStorage.getItem('currentStudent');
    return student ? (JSON.parse(student) as Student) : null;
  }

  logout(): void {
    localStorage.removeItem('currentStudent');
  }
}
