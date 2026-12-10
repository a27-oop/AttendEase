import { useState } from "react";
import type { ElementType } from "react";

import Courses from "./pages/Courses";
import CourseGroups from "./pages/CourseGroups";
import Batches from "./pages/Batches";
import Students from "./pages/Students";
import Attendance from "./pages/Attendance";
import History from "./pages/History";
import Reports from "./pages/Reports";

import {
  LayoutDashboard,
  Users,
  BookOpen,
  Layers,
  ClipboardCheck,
  History as HistoryIcon,
  ChartNoAxesCombined,
  Search,
  Bell,
  UserCircle,
  UserRound,
  UserCheck,
  UserX,
  TrendingUp,
  CalendarDays,
  MoreHorizontal,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  getStudents,
  getAttendance,
  getBatches,
  getCourses,
} from "./utils/storage";

// Date helper
function getLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Sidebar
function Sidebar({
  activePage,
  setActivePage,
}: {
  activePage: string;
  setActivePage: (page: string) => void;
}) {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Courses", icon: BookOpen },
    { name: "Batches", icon: Layers },
    { name: "Course Groups", icon: Layers },
    { name: "Students", icon: Users },
    { name: "Attendance", icon: ClipboardCheck },
    { name: "History", icon: HistoryIcon },
    { name: "Reports", icon: ChartNoAxesCombined },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-slate-200 p-6">

      <div className="mb-10">
        <h1 className="text-2xl font-bold text-indigo-600">
          AttendEase
        </h1>

        <p className="text-xs text-slate-400 mt-1">
          Student Management System
        </p>
      </div>

      <p className="text-xs font-semibold text-slate-400 uppercase mb-4">
        Main Menu
      </p>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              onClick={() => setActivePage(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
                activePage === item.name
                  ? "bg-indigo-600 text-white"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="absolute bottom-8 left-6">
        <div className="flex items-center gap-3">
          <UserCircle size={35} className="text-indigo-600" />

          <div>
            <p className="text-sm font-semibold">Admin User</p>
            <p className="text-xs text-slate-400">Administrator</p>
          </div>
        </div>
      </div>

    </aside>
  );
}

// Statistics Card
interface StatCardProps {
  title: string;
  value: string;
  description: string;
  icon: ElementType;
  color: string;
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">

      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-slate-500">{title}</p>

          <h2 className="text-3xl font-bold mt-3 text-slate-800">
            {value}
          </h2>

          <p className="text-xs text-slate-400 mt-2">
            {description}
          </p>
        </div>

        <div className={`p-4 rounded-xl ${color}`}>
          <Icon size={24} />
        </div>
      </div>

    </div>
  );
}

// Dashboard
function Dashboard({
  onViewAll,
}: {
  onViewAll: () => void;
}) {
  const students = getStudents();
  const attendance = getAttendance();
  const batches = getBatches();
  const courses = getCourses();

  const today = getLocalDate(new Date());

  const todayRecords = attendance.filter(
    (record) => record.date === today
  );

  const totalStudents = students.length;
  const totalBatches = batches.length;
  const totalCourses = courses.length;

  const present = todayRecords.filter(
    (record) => record.status === "Present"
  ).length;

  const absent = todayRecords.filter(
    (record) => record.status === "Absent"
  ).length;

  const late = todayRecords.filter(
    (record) => record.status === "Late"
  ).length;

  const attendanceRate =
    todayRecords.length > 0
      ? ((present + late) / todayRecords.length) * 100
      : 0;

  // Last 7 days chart data
  const attendanceData = Array.from(
    { length: 7 },
    (_, index) => {
      const date = new Date();

      date.setDate(date.getDate() - (6 - index));

      const dateString = getLocalDate(date);

      const dayRecords = attendance.filter(
        (record) => record.date === dateString
      );

      return {
        day: date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),

        present: dayRecords.filter(
          (record) => record.status === "Present"
        ).length,

        absent: dayRecords.filter(
          (record) => record.status === "Absent"
        ).length,

        late: dayRecords.filter(
          (record) => record.status === "Late"
        ).length,
      };
    }
  );

  // Recent attendance records
  const recentAttendance = [...attendance]
    .sort((a, b) => {
      if (a.date !== b.date) {
        return b.date.localeCompare(a.date);
      }

      return b.id.localeCompare(a.id);
    })
    .slice(0, 5);

  const formattedDate = new Date().toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }
  );

  return (
    <main className="ml-64 min-h-screen p-8">

      {/* Header */}
      <header className="flex justify-between items-center mb-8">

        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Dashboard
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            Welcome back! Here's your attendance overview.
          </p>
        </div>

        <div className="flex items-center gap-5">

          <div className="relative hidden md:block">
            <Search
              className="absolute left-3 top-3 text-slate-400"
              size={18}
            />

            <input
              type="text"
              placeholder="Search..."
              className="bg-white border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none"
            />
          </div>

          <button className="relative p-2 rounded-xl bg-white border border-slate-200">
            <Bell size={20} className="text-slate-600" />
          </button>

          <UserCircle size={38} className="text-indigo-600" />

        </div>
      </header>

      {/* Date */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <CalendarDays size={17} />
        {formattedDate}
      </div>

      {/* Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

        <StatCard
          title="Total Students"
          value={String(totalStudents)}
          description="Registered students"
          icon={UserRound}
          color="bg-indigo-100 text-indigo-600"
        />

        <StatCard
          title="Total Batches"
          value={String(totalBatches)}
          description="Created student batches"
          icon={Layers}
          color="bg-blue-100 text-blue-600"
        />

        <StatCard
          title="Total Courses"
          value={String(totalCourses)}
          description="Registered courses"
          icon={BookOpen}
          color="bg-orange-100 text-orange-600"
        />

        <StatCard
          title="Present Today"
          value={String(present)}
          description="Students marked present"
          icon={UserCheck}
          color="bg-green-100 text-green-600"
        />

        <StatCard
          title="Absent Today"
          value={String(absent)}
          description="Today's absent students"
          icon={UserX}
          color="bg-red-100 text-red-600"
        />

        <StatCard
          title="Attendance Rate"
          value={`${attendanceRate.toFixed(1)}%`}
          description={`${late} students marked late`}
          icon={TrendingUp}
          color="bg-purple-100 text-purple-600"
        />

      </section>

      {/* Attendance Chart */}
      <section className="bg-white rounded-2xl p-6 mt-8 border border-slate-100 shadow-sm">

        <div className="flex justify-between items-center mb-6">

          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Attendance Overview
            </h3>

            <p className="text-sm text-slate-400 mt-1">
              Last 7 days attendance statistics
            </p>
          </div>

          <MoreHorizontal size={22} className="text-slate-400" />

        </div>

        <div className="h-80 w-full min-w-0">

          <ResponsiveContainer width="100%" height="100%">

            <AreaChart data={attendanceData}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis dataKey="day" />

              <YAxis allowDecimals={false} />

              <Tooltip />

              <Area
                type="monotone"
                dataKey="present"
                name="Present"
                stroke="#2563eb"
                fill="#3b82f6"
                fillOpacity={0.25}
                strokeWidth={3}
                activeDot={{ r: 5 }}
              />

              <Area
                type="monotone"
                dataKey="absent"
                name="Absent"
                stroke="#dc2626"
                fill="#ef4444"
                fillOpacity={0.20}
                strokeWidth={3}
                activeDot={{ r: 5 }}
              />

              <Area
                type="monotone"
                dataKey="late"
                name="Late"
                stroke="#eab308"
                fill="#eab308"
                fillOpacity={0.15}
                strokeWidth={2}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

      </section>

      {/* Recent Attendance */}
      <section className="bg-white rounded-2xl p-6 mt-8 border border-slate-100 shadow-sm">

        <div className="flex justify-between items-center mb-6">

          <div>
            <h3 className="text-lg font-bold text-slate-800">
              Recent Attendance
            </h3>

            <p className="text-sm text-slate-400 mt-1">
              Latest student attendance records
            </p>
          </div>

          <button
            onClick={onViewAll}
            className="text-indigo-600 text-sm font-semibold"
          >
            View All
          </button>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead>
              <tr className="text-xs text-slate-400 border-b border-slate-100">
                <th className="py-4">Student ID</th>
                <th className="py-4">Student Name</th>
                <th className="py-4">Department</th>
                <th className="py-4">Batch</th>
                <th className="py-4">Course</th>
                <th className="py-4">Date</th>
                <th className="py-4">Status</th>
              </tr>
            </thead>

            <tbody>

              {recentAttendance.map((record) => {
                const student = students.find(
                  (item) => item.id === record.studentId
                );

                const batch = batches.find(
                  (item) => item.id === record.batchId
                );

                const course = courses.find(
                  (item) => item.id === record.courseId
                );

                return (
                  <tr
                    key={record.id}
                    className="border-b border-slate-50 text-sm"
                  >

                    <td className="py-4 font-medium">
                      {student?.studentId || record.studentId}
                    </td>

                    <td className="py-4 font-semibold text-slate-700">
                      {record.studentName}
                    </td>

                    <td className="py-4 text-slate-500">
                      {student?.department || "N/A"}
                    </td>

                    <td className="py-4 text-slate-500">
                      {batch?.batchName || "N/A"}
                    </td>

                    <td className="py-4 text-slate-500">
                      {course?.courseName || "N/A"}
                    </td>

                    <td className="py-4 text-slate-500">
                      {record.date}
                    </td>

                    <td className="py-4">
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

                  </tr>
                );
              })}

              {recentAttendance.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-10 text-slate-400"
                  >
                    No attendance records available yet.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </section>

    </main>
  );
}

// Main Application
function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  return (
    <div className="min-h-screen bg-slate-50">

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {activePage === "Dashboard" && (
        <Dashboard onViewAll={() => setActivePage("History")} />
      )}

      {activePage === "Courses" && <Courses />}

      {activePage === "Batches" && (
        <main className="ml-64 min-h-screen p-8">
          <Batches />
        </main>
      )}

      {activePage === "Course Groups" && (
        <main className="ml-64 min-h-screen p-8">
          <CourseGroups />
        </main>
      )}

      {activePage === "Students" && <Students />}

      {activePage === "Attendance" && <Attendance />}

      {activePage === "History" && <History />}

      {activePage === "Reports" && <Reports />}

    </div>
  );
}

export default App;