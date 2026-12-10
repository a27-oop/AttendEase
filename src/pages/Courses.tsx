import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X, BookOpen } from "lucide-react";
import type { Course } from "../types";
import {
  getCourses,
  saveCourses,
  getCourseGroups,
  getAttendance,
} from "../utils/storage";

function Courses() {
  const [courses, setCourses] = useState<Course[]>(getCourses);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [form, setForm] = useState({
    courseName: "",
    courseCode: "",
    description: "",
  });

  useEffect(() => {
    saveCourses(courses);
  }, [courses]);

  const filteredCourses = courses.filter((course) =>
    `${course.courseName} ${course.courseCode} ${course.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const duplicate = courses.some(
      (course) =>
        course.courseCode.toLowerCase() === form.courseCode.toLowerCase() &&
        course.id !== editId
    );

    if (duplicate) {
      alert("This Course Code already exists!");
      return;
    }

    if (editId) {
      setCourses((prev) =>
        prev.map((course) =>
          course.id === editId ? { ...course, ...form } : course
        )
      );
    } else {
      const newCourse: Course = {
        id: crypto.randomUUID(),
        ...form,
      };

      setCourses((prev) => [...prev, newCourse]);
    }

    closeForm();
  }

  function openEdit(course: Course) {
    setForm({
      courseName: course.courseName,
      courseCode: course.courseCode,
      description: course.description || "",
    });

    setEditId(course.id);
    setShowForm(true);
  }

  function deleteCourse(id: string) {
    const isUsed =
      getCourseGroups().some((group) => group.courseId === id) ||
      getAttendance().some((record) => record.courseId === id);

    if (isUsed) {
      alert("This course is already linked to a Course Group or Attendance. You cannot delete it.");
      return;
    }

    if (window.confirm("Are you sure you want to delete this course?")) {
      setCourses((prev) => prev.filter((course) => course.id !== id));
    }
  }

  function closeForm() {
    setShowForm(false);
    setEditId(null);

    setForm({
      courseName: "",
      courseCode: "",
      description: "",
    });
  }

  return (
    <main className="ml-64 min-h-screen p-8">

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Course Management
          </h1>

          <p className="text-sm text-slate-400 mt-1">
            Create and manage your courses.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Course
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">

        <div className="flex justify-between items-center mb-6">
          <h2 className="font-bold text-lg">
            Course List ({courses.length})
          </h2>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="border border-slate-200 rounded-xl py-2 pl-10 pr-4 outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="border border-slate-200 rounded-xl p-5 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl">
                  <BookOpen size={22} />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => openEdit(course)}
                    className="text-indigo-600"
                    title="Edit"
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    onClick={() => deleteCourse(course.id)}
                    className="text-red-500"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <h3 className="font-bold text-lg text-slate-800">
                {course.courseName}
              </h3>

              <p className="text-sm text-indigo-600 font-semibold mt-1">
                Course Code: {course.courseCode}
              </p>

              <p className="text-sm text-slate-500 mt-3">
                {course.description || "No description available."}
              </p>
            </div>
          ))}

          {filteredCourses.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-400">
              No courses found.
            </div>
          )}

        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl p-7 w-full max-w-lg">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">
                {editId ? "Edit Course" : "Add New Course"}
              </h2>

              <button onClick={closeForm}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <input
                required
                placeholder="Course Name"
                value={form.courseName}
                onChange={(e) =>
                  setForm({ ...form, courseName: e.target.value })
                }
                className="w-full border p-3 rounded-xl"
              />

              <input
                required
                placeholder="Course Code"
                value={form.courseCode}
                onChange={(e) =>
                  setForm({ ...form, courseCode: e.target.value })
                }
                className="w-full border p-3 rounded-xl"
              />

              <textarea
                placeholder="Course Description"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="w-full border p-3 rounded-xl"
                rows={3}
              />

              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700"
              >
                {editId ? "Update Course" : "Save Course"}
              </button>

            </form>
          </div>
        </div>
      )}

    </main>
  );
}

export default Courses;