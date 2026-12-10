import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, X } from "lucide-react";
import type { Student } from "../types";
import {
  getStudents,
  saveStudents,
  getBatches,
} from "../utils/storage";

function Students() {
  const [students, setStudents] = useState<Student[]>(getStudents);
  const [batches] = useState(getBatches);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: "",
    studentId: "",
    batchId: "",
    department: "",
    semester: "",
    email: "",
  });

  useEffect(() => {
    saveStudents(students);
  }, [students]);

  const selectedBatch = batches.find(
    (batch) => batch.id === form.batchId
  );

  const filteredStudents = students.filter((student) => {
    const batchName =
      batches.find((batch) => batch.id === student.batchId)?.batchName || "";

    return `${student.name} ${student.studentId} ${student.department} ${batchName}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedBatch) {
      alert("Please select a Batch.");
      return;
    }

    const studentData = {
      ...form,
      department: selectedBatch.department,
      semester: selectedBatch.semester,
    };

    if (editId) {
      setStudents((prev) =>
        prev.map((student) =>
          student.id === editId
            ? { ...student, ...studentData }
            : student
        )
      );
    } else {
      const newStudent: Student = {
        id: crypto.randomUUID(),
        ...studentData,
      };

      setStudents((prev) => [...prev, newStudent]);
    }

    closeForm();
  }

  function openEdit(student: Student) {
    setForm({
      name: student.name,
      studentId: student.studentId,
      batchId: student.batchId || "",
      department: student.department,
      semester: student.semester,
      email: student.email,
    });

    setEditId(student.id);
    setShowForm(true);
  }

  function deleteStudent(id: string) {
    if (window.confirm("Are you sure you want to delete this student?")) {
      setStudents((prev) =>
        prev.filter((student) => student.id !== id)
      );
    }
  }

  function closeForm() {
    setShowForm(false);
    setEditId(null);

    setForm({
      name: "",
      studentId: "",
      batchId: "",
      department: "",
      semester: "",
      email: "",
    });
  }

  return (
    <main className="ml-64 min-h-screen p-8">

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Student Management
          </h1>

          <p className="text-sm text-slate-400 mt-1">
            Manage all registered students.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-3 rounded-xl hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Student
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">

        <div className="flex justify-between items-center mb-6">

          <h2 className="font-bold text-lg">
            Student List ({students.length})
          </h2>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students..."
              className="border border-slate-200 rounded-xl py-2 pl-10 pr-4 outline-none focus:border-indigo-500"
            />
          </div>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead>
              <tr className="text-xs text-slate-400 border-b">
                <th className="py-4">Student ID</th>
                <th>Name</th>
                <th>Batch</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {filteredStudents.map((student) => {

                const batch = batches.find(
                  (item) => item.id === student.batchId
                );

                return (
                  <tr key={student.id} className="border-b text-sm">

                    <td className="py-4 font-semibold">
                      {student.studentId}
                    </td>

                    <td className="font-medium">
                      {student.name}
                    </td>

                    <td>
                      {batch?.batchName || "Not Assigned"}
                    </td>

                    <td className="text-slate-500">
                      {student.department}
                    </td>

                    <td>{student.semester}</td>

                    <td className="text-slate-500">
                      {student.email}
                    </td>

                    <td>
                      <div className="flex gap-3">

                        <button
                          onClick={() => openEdit(student)}
                          className="text-indigo-600"
                          title="Edit"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => deleteStudent(student.id)}
                          className="text-red-500"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>

                      </div>
                    </td>

                  </tr>
                );
              })}

              {filteredStudents.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-10 text-slate-400"
                  >
                    No students found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      </div>

      {showForm && (

        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl p-7 w-full max-w-lg">

            <div className="flex justify-between items-center mb-6">

              <h2 className="text-xl font-bold">
                {editId ? "Edit Student" : "Add New Student"}
              </h2>

              <button onClick={closeForm}>
                <X />
              </button>

            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <input
                required
                placeholder="Full Name"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                className="w-full border p-3 rounded-xl"
              />

              <input
                required
                placeholder="Student ID"
                value={form.studentId}
                onChange={(e) =>
                  setForm({ ...form, studentId: e.target.value })
                }
                className="w-full border p-3 rounded-xl"
              />

              <select
                required
                value={form.batchId}
                onChange={(e) =>
                  setForm({ ...form, batchId: e.target.value })
                }
                className="w-full border p-3 rounded-xl"
              >
                <option value="">Select Batch</option>

                {batches.map((batch) => (
                  <option key={batch.id} value={batch.id}>
                    {batch.batchName}
                  </option>
                ))}
              </select>

              {selectedBatch && (
                <div className="bg-indigo-50 rounded-xl p-3 text-sm space-y-1">
                  <p>
                    <strong>Department:</strong>{" "}
                    {selectedBatch.department}
                  </p>

                  <p>
                    <strong>Semester:</strong>{" "}
                    {selectedBatch.semester}
                  </p>
                </div>
              )}

              <input
                required
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                className="w-full border p-3 rounded-xl"
              />

              <button
                type="submit"
                className="w-full bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700"
              >
                {editId ? "Update Student" : "Save Student"}
              </button>

            </form>

          </div>

        </div>

      )}

    </main>
  );
}

export default Students;