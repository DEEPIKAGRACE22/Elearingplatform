export interface Enrollment {
  id: number | string;
  studentId: number | string;
  courseId: number | string;
  progress: number;
  enrolledDate: string;
}
