import { useMemo, useState } from "react";
import {
  Search,
  CalendarDays,
  Trash2,
  Users,
} from "lucide-react";

import type { AttendanceRecord } from "../types";

import {
  getAttendance,
  saveAttendance,
  getStudents,
  getBatches,
  getCourses,
  getCourseGroups,
} from "../utils/storage";

function History() {
  const [records, setRecords] = useState<AttendanceRecord[]>(getAttendance);

  const students = getStudents();
  const batches = getBatches();
  const courses = getCourses();
  const courseGroups = getCourseGroups();

  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [batchFilter, setBatchFilter] = useState("All");
  const [courseFilter, setCourseFilter] = useState("All");

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const student = students.find(
        (s) => s.id === record.studentId
      );

      const batch = batches.find(
        (b) => b.id === record.batchId
      );

      const course = courses.find(
        (c) => c.id === record.courseId
      );

      const group = courseGroups.find(
        (g) => g.id === record.courseGroupId
      );

      const searchText = `
        ${record.studentName}
        ${student?.studentId || ""}
        ${batch?.batchName || ""}
        ${course?.courseName || ""}
        ${group?.groupName || ""}
      `.toLowerCase();

      const matchesSearch = searchText.includes(
        search.toLowerCase()
      );

      const matchesDate =
        !selectedDate || record.date === selectedDate;

      const matchesStatus =
        statusFilter === "All" ||
        record.status === statusFilter;

      const matchesBatch =
        batchFilter === "All" ||
        record.batchId === batchFilter;

      const matchesCourse =
        courseFilter === "All" ||
        record.courseId === courseFilter;

      return (
        matchesSearch &&
        matchesDate &&
        matchesStatus &&
        matchesBatch &&
        matchesCourse
      );
    });
  }, [
    records,
    students,
    batches,
    courses,
    courseGroups,
    search,
    selectedDate,
    statusFilter,
    batchFilter,
    courseFilter,
  ]);

  const present = filteredRecords.filter(
    (r) => r.status === "Present"
  ).length;

  const absent = filteredRecords.filter(
    (r) => r.status === "Absent"
  ).length;

  const late = filteredRecords.filter(
    (r) => r.status === "Late"
  ).length;

  function deleteRecord(id: string) {
    if (!window.confirm("Delete this attendance record?")) {
      return;
    }

    const updated = records.filter(
      (record) => record.id !== id
    );

    setRecords(updated);
    saveAttendance(updated);
  }

  function clearFilters() {
    setSearch("");
    setSelectedDate("");
    setStatusFilter("All");
    setBatchFilter("All");
    setCourseFilter("All");
  }

  return (
    <main className="ml-64 min-h-screen p-8">

      {/* Page Header */}

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Attendance History
        </h1>

        <p className="text-sm text-slate-400 mt-2">
          View and manage previous attendance records.
        </p>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">

        <div className="bg-white p-5 rounded-xl border">
          <p className="text-sm text-slate-400">
            Total Records
          </p>

          <h2 className="text-2xl font-bold mt-2">
            {filteredRecords.length}
          </h2>
        </div>

        <div className="bg-green-50 p-5 rounded-xl">
          <p className="text-sm text-green-600">
            Present
          </p>

          <h2 className="text-2xl font-bold text-green-700 mt-2">
            {present}
          </h2>
        </div>

        <div className="bg-red-50 p-5 rounded-xl">
          <p className="text-sm text-red-600">
            Absent
          </p>

          <h2 className="text-2xl font-bold text-red-700 mt-2">
            {absent}
          </h2>
        </div>

        <div className="bg-yellow-50 p-5 rounded-xl">
          <p className="text-sm text-yellow-600">
            Late
          </p>

          <h2 className="text-2xl font-bold text-yellow-700 mt-2">
            {late}
          </h2>
        </div>

      </div>

      {/* Filters */}

      <div className="bg-white p-5 rounded-2xl border mb-6">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          {/* Search */}

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student, ID, course..."
              className="w-full border rounded-xl py-2.5 pl-10 pr-4 outline-none"
            />
          </div>

          {/* Date Filter */}

          <div className="relative">
            <CalendarDays
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="date"
              value={selectedDate}
              onChange={(e) =>
                setSelectedDate(e.target.value)
              }
              className="w-full border rounded-xl py-2.5 pl-10 pr-4 outline-none"
            />
          </div>

          {/* Status Filter */}

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="border rounded-xl p-2.5 outline-none"
          >
            <option value="All">All Status</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Late">Late</option>
          </select>

          {/* Batch Filter */}

          <select
            value={batchFilter}
            onChange={(e) =>
              setBatchFilter(e.target.value)
            }
            className="border rounded-xl p-2.5 outline-none"
          >
            <option value="All">All Batches</option>

            {batches.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {batch.batchName}
              </option>
            ))}
          </select>

          {/* Course Filter */}

          <select
            value={courseFilter}
            onChange={(e) =>
              setCourseFilter(e.target.value)
            }
            className="border rounded-xl p-2.5 outline-none"
          >
            <option value="All">All Courses</option>

            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.courseName}
              </option>
            ))}
          </select>

        </div>

        <button
          onClick={clearFilters}
          className="text-indigo-600 text-sm mt-4 hover:underline"
        >
          Clear Filters
        </button>

      </div>

      {/* History Table */}

      <div className="bg-white rounded-2xl border p-6">

        <h2 className="font-bold text-lg mb-5">
          <Users className="inline mr-2 text-indigo-600" />
          Attendance Records
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead>
              <tr className="text-xs text-slate-400 border-b">
                <th className="py-4">Student ID</th>
                <th>Student Name</th>
                <th>Course</th>
                <th>Course Group</th>
                <th>Batch</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredRecords.map((record) => {
                const student = students.find(
                  (s) => s.id === record.studentId
                );

                const batch = batches.find(
                  (b) => b.id === record.batchId
                );

                const course = courses.find(
                  (c) => c.id === record.courseId
                );

                const group = courseGroups.find(
                  (g) => g.id === record.courseGroupId
                );

                return (
                  <tr
                    key={record.id}
                    className="border-b text-sm"
                  >

                    <td className="py-4 font-semibold">
                      {student?.studentId || "N/A"}
                    </td>

                    <td className="font-medium">
                      {record.studentName}
                    </td>

                    <td>
                      {course?.courseName || "Not Assigned"}
                    </td>

                    <td>
                      {group?.groupName || "Not Assigned"}
                    </td>

                    <td>
                      {batch?.batchName || "Not Assigned"}
                    </td>

                    <td>{record.date}</td>

                    <td>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          record.status === "Present"
                            ? "bg-green-100 text-green-700"
                            : record.status === "Absent"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>

                    <td>
                      <button
                        onClick={() =>
                          deleteRecord(record.id)
                        }
                        className="text-red-500 hover:text-red-700"
                        title="Delete record"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>

                  </tr>
                );
              })}

              {filteredRecords.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-10 text-slate-400"
                  >
                    No attendance records found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

    </main>
  );
}

export default History;