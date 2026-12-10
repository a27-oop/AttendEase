import { useMemo, useState } from "react";
import { Search, Download, ChartNoAxesCombined } from "lucide-react";

import type { Student } from "../types";

import {
  getStudents,
  getAttendance,
  getBatches,
  getCourses,
} from "../utils/storage";

function Reports() {
  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("All");
  const [courseFilter, setCourseFilter] = useState("All");

  const students = getStudents();
  const attendance = getAttendance();
  const batches = getBatches();
  const courses = getCourses();

  const reports = useMemo(() => {
    return students
      .filter((student) =>
        batchFilter === "All" || student.batchId === batchFilter
      )
      .map((student: Student) => {
        const records = attendance.filter(
          (record) =>
            record.studentId === student.id &&
            (courseFilter === "All" ||
              record.courseId === courseFilter)
        );

        const total = records.length;

        const present = records.filter(
          (r) => r.status === "Present"
        ).length;

        const absent = records.filter(
          (r) => r.status === "Absent"
        ).length;

        const late = records.filter(
          (r) => r.status === "Late"
        ).length;

        const attended = present + late;

        const percentage =
          total > 0 ? (attended / total) * 100 : 0;

        const batch = batches.find(
          (b) => b.id === student.batchId
        );

        return {
          ...student,
          batchName: batch?.batchName || "Not Assigned",
          total,
          present,
          absent,
          late,
          percentage,
        };
      });
  }, [students, attendance, batches, batchFilter, courseFilter]);

  const filteredReports = reports.filter((student) =>
    `${student.name} ${student.studentId} ${student.batchName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalStudents = filteredReports.length;

  const totalRecords = filteredReports.reduce(
    (sum, student) => sum + student.total,
    0
  );

  const studentsWithRecords = filteredReports.filter(
    (student) => student.total > 0
  );

  const averageAttendance =
    studentsWithRecords.length > 0
      ? studentsWithRecords.reduce(
          (sum, student) => sum + student.percentage,
          0
        ) / studentsWithRecords.length
      : 0;

  function exportCSV() {
    const headers = [
      "Student ID",
      "Name",
      "Batch",
      "Department",
      "Total Classes",
      "Present",
      "Absent",
      "Late",
      "Attendance Percentage",
    ];

    const rows = filteredReports.map((student) => [
      student.studentId,
      student.name,
      student.batchName,
      student.department,
      student.total,
      student.present,
      student.absent,
      student.late,
      student.percentage.toFixed(2) + "%",
    ]);

    const csv = [
      headers,
      ...rows,
    ].map((row) =>
      row.map((value) =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(",")
    ).join("\n");

    const blob = new Blob(
      ["\uFEFF" + csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "attendease-reports.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <main className="ml-64 min-h-screen p-8">

      {/* Header */}

      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Attendance Reports
          </h1>

          <p className="text-sm text-slate-400 mt-2">
            Student attendance performance and analytics.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700"
        >
          <Download size={18} />
          Export CSV
        </button>

      </div>

      {/* Filters */}

      <div className="bg-white border p-5 rounded-2xl mb-6">

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="border rounded-xl p-3 outline-none"
          >
            <option value="All">All Batches</option>

            {batches.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {batch.batchName}
              </option>
            ))}
          </select>

          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="border rounded-xl p-3 outline-none"
          >
            <option value="All">All Courses</option>

            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.courseName}
              </option>
            ))}
          </select>

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student..."
              className="w-full border rounded-xl py-2.5 pl-10 pr-4 outline-none"
            />

          </div>

        </div>

        <button
          onClick={() => {
            setBatchFilter("All");
            setCourseFilter("All");
            setSearch("");
          }}
          className="text-indigo-600 text-sm mt-4 hover:underline"
        >
          Clear Filters
        </button>

      </div>

      {/* Summary */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

        <div className="bg-white border p-6 rounded-2xl">
          <p className="text-sm text-slate-400">
            Total Students
          </p>

          <h2 className="text-3xl font-bold mt-3">
            {totalStudents}
          </h2>
        </div>

        <div className="bg-white border p-6 rounded-2xl">
          <p className="text-sm text-slate-400">
            Average Attendance
          </p>

          <h2 className="text-3xl font-bold text-indigo-600 mt-3">
            {averageAttendance.toFixed(1)}%
          </h2>
        </div>

        <div className="bg-white border p-6 rounded-2xl">
          <p className="text-sm text-slate-400">
            Total Attendance Records
          </p>

          <h2 className="text-3xl font-bold mt-3">
            {totalRecords}
          </h2>
        </div>

      </div>

      {/* Report Table */}

      <div className="bg-white border rounded-2xl p-6">

        <h2 className="text-lg font-bold mb-6">
          <ChartNoAxesCombined className="inline mr-2 text-indigo-600" />
          Student Performance
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead>
              <tr className="text-xs text-slate-400 border-b">
                <th className="py-4">Student ID</th>
                <th>Name</th>
                <th>Batch</th>
                <th>Total Classes</th>
                <th>Present</th>
                <th>Absent</th>
                <th>Late</th>
                <th>Attendance %</th>
                <th>Performance</th>
              </tr>
            </thead>

            <tbody>

              {filteredReports.map((student) => (

                <tr key={student.id} className="border-b text-sm">

                  <td className="py-4 font-semibold">
                    {student.studentId}
                  </td>

                  <td>{student.name}</td>

                  <td>{student.batchName}</td>

                  <td>{student.total}</td>

                  <td className="text-green-600 font-semibold">
                    {student.present}
                  </td>

                  <td className="text-red-600 font-semibold">
                    {student.absent}
                  </td>

                  <td className="text-yellow-600 font-semibold">
                    {student.late}
                  </td>

                  <td className="font-bold">
                    {student.percentage.toFixed(1)}%
                  </td>

                  <td>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        student.total === 0
                          ? "bg-slate-100 text-slate-600"
                          : student.percentage >= 75
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {student.total === 0
                        ? "No Records"
                        : student.percentage >= 75
                        ? "Good"
                        : "Low"}
                    </span>
                  </td>

                </tr>

              ))}

              {filteredReports.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="text-center py-10 text-slate-400"
                  >
                    No student reports found.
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

export default Reports;