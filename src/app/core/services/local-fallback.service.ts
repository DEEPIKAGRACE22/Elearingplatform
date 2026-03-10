import { Injectable } from '@angular/core';
import { Course } from '../../models/course';
import { Enrollment } from '../../models/enrollment';
import { Instructor } from '../../models/instructor';
import { Student } from '../../models/student';

const STORAGE_KEYS = {
  courses: 'offline_courses',
  instructors: 'offline_instructors',
  students: 'offline_students',
  enrollments: 'offline_enrollments'
};

@Injectable({
  providedIn: 'root'
})
export class LocalFallbackService {
  private readonly defaultCourses: Course[] = [
    {
      id: '1',
      title: 'Angular 17 Complete Bootcamp',
      description: 'Build production-ready Angular applications with standalone APIs, signals, RxJS and Material UI.',
      category: 'Web Development',
      level: 'Intermediate',
      duration: '8 weeks',
      price: 79,
      rating: 4.8,
      image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80',
      instructorId: '1',
      trending: true,
      createdDate: '2026-01-10'
    },
    {
      id: '2',
      title: 'Python for Data Science',
      description: 'Learn Python, NumPy, Pandas, and machine learning workflows for practical business cases.',
      category: 'Data Science',
      level: 'Beginner',
      duration: '10 weeks',
      price: 89,
      rating: 4.7,
      image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80',
      instructorId: '2',
      trending: true,
      createdDate: '2025-12-21'
    },
    {
      id: '3',
      title: 'UI/UX Design Mastery',
      description: 'Design user-centered interfaces, wireframes, and prototypes for web and mobile products.',
      category: 'Design',
      level: 'Beginner',
      duration: '6 weeks',
      price: 69,
      rating: 4.6,
      image: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=1200&q=80',
      instructorId: '3',
      trending: false,
      createdDate: '2025-11-02'
    },
    {
      id: '4',
      title: 'Cloud Fundamentals with AWS',
      description: 'Understand cloud architecture, compute, storage, and deployment strategies on AWS.',
      category: 'Cloud',
      level: 'Intermediate',
      duration: '8 weeks',
      price: 99,
      rating: 4.5,
      image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
      instructorId: '4',
      trending: true,
      createdDate: '2026-02-05'
    }
  ];

  private readonly defaultInstructors: Instructor[] = [
    {
      id: '1',
      name: 'Aarav Menon',
      bio: 'Senior frontend architect with 12+ years building enterprise learning products.',
      photo: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80',
      expertise: 'Angular, TypeScript, Architecture'
    },
    {
      id: '2',
      name: 'Sophia Carter',
      bio: 'Data scientist specializing in production-grade analytics and model deployment.',
      photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
      expertise: 'Data Science, Python, MLOps'
    },
    {
      id: '3',
      name: 'Liam Delgado',
      bio: 'Design mentor helping teams create accessible and conversion-focused interfaces.',
      photo: 'https://images.unsplash.com/photo-1545167622-3a6ac756afa4c?auto=format&fit=crop&w=800&q=80',
      expertise: 'UI/UX, Product Design'
    },
    {
      id: '4',
      name: 'Noah Ibrahim',
      bio: 'Cloud solutions engineer focused on scalable infrastructure and automation.',
      photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80',
      expertise: 'AWS, Cloud Architecture'
    }
  ];

  private readonly defaultStudents: Student[] = [
    {
      id: '1',
      name: 'Deepika Rao',
      email: 'deepika@example.com',
      password: 'password123'
    }
  ];

  private readonly defaultEnrollments: Enrollment[] = [
    {
      id: '1',
      studentId: '1',
      courseId: '1',
      progress: 45,
      enrolledDate: '2026-02-02'
    },
    {
      id: '2',
      studentId: '1',
      courseId: '2',
      progress: 70,
      enrolledDate: '2026-01-20'
    }
  ];

  getCourses(): Course[] {
    return this.readList(STORAGE_KEYS.courses, this.defaultCourses);
  }

  getCourseById(id: number | string): Course | undefined {
    return this.getCourses().find((course) => Number(course.id) === Number(id));
  }

  getInstructors(): Instructor[] {
    return this.readList(STORAGE_KEYS.instructors, this.defaultInstructors);
  }

  getInstructorById(id: number | string): Instructor | undefined {
    return this.getInstructors().find((instructor) => Number(instructor.id) === Number(id));
  }

  getStudents(): Student[] {
    return this.readList(STORAGE_KEYS.students, this.defaultStudents);
  }

  saveStudents(students: Student[]): void {
    this.writeList(STORAGE_KEYS.students, students);
  }

  getEnrollments(studentId?: number | string): Enrollment[] {
    const enrollments = this.readList(STORAGE_KEYS.enrollments, this.defaultEnrollments);
    if (!studentId) {
      return enrollments;
    }

    return enrollments.filter((enrollment) => this.idsEqual(enrollment.studentId, studentId));
  }

  saveEnrollments(enrollments: Enrollment[]): void {
    this.writeList(STORAGE_KEYS.enrollments, enrollments);
  }

  nextId(existing: Array<{ id: number | string }>): string {
    const nextNumericId = existing.reduce((max, item) => {
      const parsed = Number(item.id);
      return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
    }, 0);

    return String(nextNumericId + 1);
  }

  private readList<T>(key: string, defaults: T[]): T[] {
    const raw = localStorage.getItem(key);
    if (!raw) {
      this.writeList(key, defaults);
      return this.clone(defaults);
    }

    try {
      return JSON.parse(raw) as T[];
    } catch {
      this.writeList(key, defaults);
      return this.clone(defaults);
    }
  }

  private writeList<T>(key: string, value: T[]): void {
    localStorage.setItem(key, JSON.stringify(value));
  }

  private clone<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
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
