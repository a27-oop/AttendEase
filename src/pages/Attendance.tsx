import { useEffect, useState } from "react";
import { Save, ClipboardCheck } from "lucide-react";

import type {
  Student,
  AttendanceRecord,
  AttendanceStatus,
} from "../types";

import {
  getStudents,
  getAttendance,
  saveAttendance,
  getCourses,
  getCourseGroups,
  getBatches,
} from "../utils/storage";

function getToday(): string {
  const today = new Date();
  const offset = today.getTimezoneOffset();

  return new Date(today.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
}

function Attendance() {
  const [students] = useState<Student[]>(getStudents);
  const [courses] = useState(getCourses);
  const [courseGroups] = useState(getCourseGroups);
  const [batches] = useState(getBatches);

  const [records, setRecords] = useState<AttendanceRecord[]>(
    getAttendance
  );

  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedDate, setSelectedDate] = useState(getToday());

  const [statusMap, setStatusMap] = useState<
    Record<string, AttendanceStatus>
  >({});

  const availableGroups = courseGroups.filter(
    (group) => group.courseId === selectedCourse
  );

  const currentGroup = courseGroups.find(
    (group) => group.id === selectedGroup
  );

  const groupStudents = students.filter(
    (student) =>
      currentGroup?.batchIds.includes(student.batchId || "") ?? false
  );

  useEffect(() => {
    if (!selectedGroup) {
      setStatusMap({});
      return;
    }

    const savedRecords = getAttendance();

    const dailyRecords = savedRecords.filter(
      (record) =>
        record.date === selectedDate &&
        record.courseGroupId === selectedGroup
    );

    const newStatusMap: Record<string, AttendanceStatus> = {};

    groupStudents.forEach((student) => {
      const existing = dailyRecords.find(
        (record) => record.studentId === student.id
      );

      newStatusMap[student.id] = existing?.status ?? "Present";
    });

    setStatusMap(newStatusMap);
    setRecords(savedRecords);

  }, [selectedGroup, selectedDate]);

  function updateStatus(
    studentId: string,
    status: AttendanceStatus
  ) {
    setStatusMap((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  }

  function markAll(status: AttendanceStatus) {
    const updated: Record<string, AttendanceStatus> = {};

    groupStudents.forEach((student) => {
      updated[student.id] = status;
    });

    setStatusMap(updated);
  }

  function handleSave() {
    if (!selectedCourse || !selectedGroup) {
      alert("Please select Course and Course Group.");
      return;
    }

    if (groupStudents.length === 0) {
      alert("No students found in this Course Group.");
      return;
    }

    const otherRecords = records.filter(
      (record) =>
        !(
          record.date === selectedDate &&
          record.courseGroupId === selectedGroup
        )
    );

    const dailyRecords: AttendanceRecord[] = groupStudents.map(
      (student) => ({
        id: `${student.id}_${selectedDate}_${selectedGroup}`,
        studentId: student.id,
        studentName: student.name,
        date: selectedDate,
        status: statusMap[student.id] ?? "Present",
        batchId: student.batchId,
        courseId: selectedCourse,
        courseGroupId: selectedGroup,
      })
    );

    const updatedRecords = [
      ...otherRecords,
      ...dailyRecords,
    ];

    saveAttendance(updatedRecords);
    setRecords(updatedRecords);

    alert("Combined Class Attendance saved successfully!");
  }

  const presentCount = groupStudents.filter(
    (student) => statusMap[student.id] === "Present"
  ).length;

  const absentCount = groupStudents.filter(
    (student) => statusMap[student.id] === "Absent"
  ).length;

  const lateCount = groupStudents.filter(
    (student) => statusMap[student.id] === "Late"
  ).length;

  return (
    <main className="ml-64 min-h-screen p-8">

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Combined Class Attendance
        </h1>

        <p className="text-sm text-slate-400 mt-2">
          Take attendance for multiple batches together.
        </p>
      </div>

      {/* Course and Group Selection */}

      <div className="bg-white p-6 rounded-2xl border mb-6">

        <h2 className="font-bold text-lg mb-5">
          Class Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <div>
            <label className="block text-sm font-medium mb-2">
              Select Course
            </label>

            <select
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(e.target.value);
                setSelectedGroup("");
              }}
              className="w-full border rounded-xl p-3"
            >
              <option value="">Select Course</option>

              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.courseName} ({course.courseCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Select Course Group
            </label>

            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              disabled={!selectedCourse}
              className="w-full border rounded-xl p-3 disabled:bg-slate-100"
            >
              <option value="">Select Course Group</option>

              {availableGroups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.groupName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Select Date
            </label>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border rounded-xl p-3"
            />
          </div>

        </div>

        {currentGroup && (
          <div className="mt-4 bg-indigo-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-indigo-700">
              Included Batches
            </p>

            <div className="flex flex-wrap gap-2 mt-2">
              {currentGroup.batchIds.map((batchId) => {
                const batch = batches.find(
                  (item) => item.id === batchId
                );

                return (
                  <span
                    key={batchId}
                    className="bg-white text-indigo-700 px-3 py-1 rounded-lg text-sm"
                  >
                    {batch?.batchName || "Unknown Batch"}
                  </span>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">

        <div className="bg-white p-5 rounded-xl border">
          <p className="text-slate-400 text-sm">Total Students</p>
          <h2 className="text-2xl font-bold mt-2">
            {groupStudents.length}
          </h2>
        </div>

        <div className="bg-green-50 p-5 rounded-xl">
          <p className="text-green-600 text-sm">Present</p>
          <h2 className="text-2xl font-bold text-green-700 mt-2">
            {presentCount}
          </h2>
        </div>

        <div className="bg-red-50 p-5 rounded-xl">
          <p className="text-red-600 text-sm">Absent</p>
          <h2 className="text-2xl font-bold text-red-700 mt-2">
            {absentCount}
          </h2>
        </div>

        <div className="bg-yellow-50 p-5 rounded-xl">
          <p className="text-yellow-600 text-sm">Late</p>
          <h2 className="text-2xl font-bold text-yellow-700 mt-2">
            {lateCount}
          </h2>
        </div>

      </div>

      {/* Attendance Table */}

      <div className="bg-white rounded-2xl border p-6">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

          <h2 className="font-bold text-lg">
            <ClipboardCheck className="inline mr-2 text-indigo-600" />
            Student Attendance
          </h2>

          <div className="flex gap-2 flex-wrap">

            <button
              onClick={() => markAll("Present")}
              disabled={!selectedGroup || groupStudents.length === 0}
              className="px-3 py-2 bg-green-100 text-green-700 rounded-lg text-sm disabled:opacity-50"
            >
              All Present
            </button>

            <button
              onClick={() => markAll("Absent")}
              disabled={!selectedGroup || groupStudents.length === 0}
              className="px-3 py-2 bg-red-100 text-red-700 rounded-lg text-sm disabled:opacity-50"
            >
              All Absent
            </button>

          </div>

        </div>

        {!selectedGroup ? (

          <p className="text-center py-10 text-slate-400">
            Please select a Course and Course Group first.
          </p>

        ) : groupStudents.length === 0 ? (

          <p className="text-center py-10 text-slate-400">
            No students found in the selected batches.
          </p>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="text-sm text-slate-400 border-b">
                  <th className="py-4">Student ID</th>
                  <th>Student Name</th>
                  <th>Batch</th>
                  <th>Department</th>
                  <th>Attendance Status</th>
                </tr>
              </thead>

              <tbody>

                {groupStudents.map((student) => {
                  const batch = batches.find(
                    (item) => item.id === student.batchId
                  );

                  return (
                    <tr key={student.id} className="border-b text-sm">

                      <td className="py-5 font-semibold">
                        {student.studentId}
                      </td>

                      <td className="font-medium">
                        {student.name}
                      </td>

                      <td>{batch?.batchName || "Not Assigned"}</td>

                      <td className="text-slate-500">
                        {student.department}
                      </td>

                      <td>
                        <select
                          value={statusMap[student.id] ?? "Present"}
                          onChange={(e) =>
                            updateStatus(
                              student.id,
                              e.target.value as AttendanceStatus
                            )
                          }
                          className="border rounded-lg p-2 outline-none"
                        >
                          <option value="Present">Present</option>
                          <option value="Absent">Absent</option>
                          <option value="Late">Late</option>
                        </select>
                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>

        )}

        <div className="flex justify-end mt-6">

          <button
            onClick={handleSave}
            disabled={!selectedGroup || groupStudents.length === 0}
            className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 disabled:opacity-50"
          >
            <Save size={18} />
            Save Attendance
          </button>

        </div>

      </div>

    </main>
  );
}

export default Attendance;