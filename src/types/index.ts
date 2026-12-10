// Batch Information
export interface Batch {
  id: string;
  batchName: string;
  department: string;
  semester: string;
  description?: string;
}

// Course Information
export interface Course {
  id: string;
  courseName: string;
  courseCode: string;
  description?: string;
}

// Course Group: One Course can contain multiple Batches
export interface CourseGroup {
  id: string;
  courseId: string;
  groupName: string;
  batchIds: string[];
}

// Student Information
export interface Student {
  id: string;
  name: string;
  studentId: string;
  department: string;
  semester: string;
  email: string;
  batchId?: string;
}

// Attendance Status
export type AttendanceStatus = "Present" | "Absent" | "Late";

// Attendance Record
export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string;
  status: AttendanceStatus;

  // Student's original Batch
  batchId?: string;

  // Course and Combined Class information
  courseId?: string;
  courseGroupId?: string;
}