import type {
  Student,
  AttendanceRecord,
  Batch,
  Course,
  CourseGroup,
} from "../types";

// LocalStorage Keys
const STUDENT_KEY = "attendease_students";
const ATTENDANCE_KEY = "attendease_attendance";
const BATCH_KEY = "attendease_batches";
const COURSE_KEY = "attendease_courses";
const COURSE_GROUP_KEY = "attendease_course_groups";

// Generate Unique ID
function generateId(): string {
  return crypto.randomUUID();
}

// Read Data from LocalStorage
function readData<T>(key: string): T[] {
  const data = localStorage.getItem(key);

  if (!data) return [];

  try {
    return JSON.parse(data) as T[];
  } catch {
    return [];
  }
}

// ======================================
// BATCH MANAGEMENT
// ======================================

// Get Batches
export function getBatches(): Batch[] {
  migrateLegacyData();
  return readData<Batch>(BATCH_KEY);
}

// Save Batches
export function saveBatches(batches: Batch[]): void {
  localStorage.setItem(BATCH_KEY, JSON.stringify(batches));
}

// Create Batch
export function createBatch(
  batchData: Omit<Batch, "id">
): Batch {
  const batches = getBatches();

  const newBatch: Batch = {
    id: generateId(),
    ...batchData,
  };

  batches.push(newBatch);
  saveBatches(batches);

  return newBatch;
}

// Update Batch
export function updateBatch(updatedBatch: Batch): void {
  const batches = getBatches();

  const updatedBatches = batches.map((batch) =>
    batch.id === updatedBatch.id ? updatedBatch : batch
  );

  saveBatches(updatedBatches);
}

// Delete Batch
export function deleteBatch(batchId: string): boolean {
  const students = getStudents();
  const attendance = getAttendance();
  const courseGroups = getCourseGroups();

  const hasStudents = students.some(
    (student) => student.batchId === batchId
  );

  const hasAttendance = attendance.some(
    (record) => record.batchId === batchId
  );

  const hasCourseGroups = courseGroups.some(
    (group) => group.batchIds.includes(batchId)
  );

  if (hasStudents || hasAttendance || hasCourseGroups) {
    return false;
  }

  const batches = getBatches().filter(
    (batch) => batch.id !== batchId
  );

  saveBatches(batches);

  return true;
}

// Search Batches
export function searchBatches(query: string): Batch[] {
  const batches = getBatches();

  return batches.filter((batch) =>
    `${batch.batchName} ${batch.department} ${batch.semester}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );
}

// ======================================
// COURSE MANAGEMENT
// ======================================

// Get Courses
export function getCourses(): Course[] {
  return readData<Course>(COURSE_KEY);
}

// Save Courses
export function saveCourses(courses: Course[]): void {
  localStorage.setItem(COURSE_KEY, JSON.stringify(courses));
}

// Create Course
export function createCourse(
  courseData: Omit<Course, "id">
): Course {
  const courses = getCourses();

  const newCourse: Course = {
    id: generateId(),
    ...courseData,
  };

  courses.push(newCourse);
  saveCourses(courses);

  return newCourse;
}

// Update Course
export function updateCourse(updatedCourse: Course): void {
  const courses = getCourses();

  const updatedCourses = courses.map((course) =>
    course.id === updatedCourse.id ? updatedCourse : course
  );

  saveCourses(updatedCourses);
}

// Delete Course
export function deleteCourse(courseId: string): boolean {
  const courseGroups = getCourseGroups();
  const attendance = getAttendance();

  const hasGroups = courseGroups.some(
    (group) => group.courseId === courseId
  );

  const hasAttendance = attendance.some(
    (record) => record.courseId === courseId
  );

  if (hasGroups || hasAttendance) {
    return false;
  }

  const courses = getCourses().filter(
    (course) => course.id !== courseId
  );

  saveCourses(courses);

  return true;
}

// Search Courses
export function searchCourses(query: string): Course[] {
  const courses = getCourses();

  return courses.filter((course) =>
    `${course.courseName} ${course.courseCode}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );
}

// ======================================
// COURSE GROUP MANAGEMENT
// ======================================

// Get Course Groups
export function getCourseGroups(): CourseGroup[] {
  return readData<CourseGroup>(COURSE_GROUP_KEY);
}

// Save Course Groups
export function saveCourseGroups(
  groups: CourseGroup[]
): void {
  localStorage.setItem(
    COURSE_GROUP_KEY,
    JSON.stringify(groups)
  );
}

// Create Course Group
export function createCourseGroup(
  groupData: Omit<CourseGroup, "id">
): CourseGroup {
  const groups = getCourseGroups();

  const newGroup: CourseGroup = {
    id: generateId(),
    ...groupData,
  };

  groups.push(newGroup);
  saveCourseGroups(groups);

  return newGroup;
}

// Update Course Group
export function updateCourseGroup(
  updatedGroup: CourseGroup
): void {
  const groups = getCourseGroups();

  const updatedGroups = groups.map((group) =>
    group.id === updatedGroup.id ? updatedGroup : group
  );

  saveCourseGroups(updatedGroups);
}

// Delete Course Group
export function deleteCourseGroup(groupId: string): boolean {
  const attendance = getAttendance();

  const hasAttendance = attendance.some(
    (record) => record.courseGroupId === groupId
  );

  if (hasAttendance) {
    return false;
  }

  const groups = getCourseGroups().filter(
    (group) => group.id !== groupId
  );

  saveCourseGroups(groups);

  return true;
}

// Get Groups by Course
export function getCourseGroupsByCourse(
  courseId: string
): CourseGroup[] {
  return getCourseGroups().filter(
    (group) => group.courseId === courseId
  );
}

// ======================================
// STUDENT MANAGEMENT
// ======================================

// Get Students
export function getStudents(): Student[] {
  migrateLegacyData();
  return readData<Student>(STUDENT_KEY);
}

// Save Students
export function saveStudents(students: Student[]): void {
  localStorage.setItem(STUDENT_KEY, JSON.stringify(students));
}

// ======================================
// ATTENDANCE MANAGEMENT
// ======================================

// Get Attendance
export function getAttendance(): AttendanceRecord[] {
  migrateLegacyData();
  return readData<AttendanceRecord>(ATTENDANCE_KEY);
}

// Save Attendance
export function saveAttendance(
  records: AttendanceRecord[]
): void {
  localStorage.setItem(
    ATTENDANCE_KEY,
    JSON.stringify(records)
  );
}

// ======================================
// LEGACY DATA MIGRATION
// ======================================

// Move old records into Default Batch
function migrateLegacyData(): void {
  const students = readData<Student>(STUDENT_KEY);
  const attendance = readData<AttendanceRecord>(ATTENDANCE_KEY);
  const batches = readData<Batch>(BATCH_KEY);

  const needsMigration =
    students.some((student) => !student.batchId) ||
    attendance.some((record) => !record.batchId);

  if (!needsMigration) return;

  let defaultBatch = batches.find(
    (batch) => batch.batchName === "Default Batch"
  );

  if (!defaultBatch) {
    defaultBatch = {
      id: generateId(),
      batchName: "Default Batch",
      department: "CSE",
      semester: "Not Assigned",
      description: "Automatically created for existing records",
    };

    batches.push(defaultBatch);
  }

  const updatedStudents = students.map((student) => ({
    ...student,
    batchId: student.batchId || defaultBatch!.id,
  }));

  const updatedAttendance = attendance.map((record) => {
    const student = updatedStudents.find(
      (item) => item.id === record.studentId
    );

    return {
      ...record,
      batchId:
        record.batchId ||
        student?.batchId ||
        defaultBatch!.id,
    };
  });

  saveBatches(batches);
  saveStudents(updatedStudents);
  saveAttendance(updatedAttendance);
}