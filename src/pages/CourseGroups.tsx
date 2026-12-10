import { useState } from "react";
import type { FormEvent } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Layers,
  BookOpen,
  Users,
} from "lucide-react";

import type { Course, Batch, CourseGroup } from "../types";

import {
  getCourses,
  getBatches,
  getCourseGroups,
  createCourseGroup,
  updateCourseGroup,
  deleteCourseGroup,
} from "../utils/storage";

export default function CourseGroups() {
  const [courses] = useState<Course[]>(() => getCourses());
  const [batches] = useState<Batch[]>(() => getBatches());
  const [groups, setGroups] = useState<CourseGroup[]>(() =>
    getCourseGroups()
  );

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingGroup, setEditingGroup] =
    useState<CourseGroup | null>(null);

  const [groupName, setGroupName] = useState("");
  const [courseId, setCourseId] = useState("");
  const [batchIds, setBatchIds] = useState<string[]>([]);

  function resetForm() {
    setGroupName("");
    setCourseId("");
    setBatchIds([]);
    setEditingGroup(null);
    setShowForm(false);
  }

  function handleBatchSelection(id: string) {
    setBatchIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = groupName.trim();

    if (!trimmedName) {
      alert("Please enter a Group Name.");
      return;
    }

    if (!courseId) {
      alert("Please select a Course.");
      return;
    }

    if (batchIds.length === 0) {
      alert("Please select at least one Batch.");
      return;
    }

    const duplicate = groups.some(
      (group) =>
        group.courseId === courseId &&
        group.groupName.toLowerCase() ===
          trimmedName.toLowerCase() &&
        group.id !== editingGroup?.id
    );

    if (duplicate) {
      alert("This Group Name already exists for this Course.");
      return;
    }

    if (editingGroup) {
      updateCourseGroup({
        ...editingGroup,
        groupName: trimmedName,
        courseId,
        batchIds,
      });
    } else {
      createCourseGroup({
        groupName: trimmedName,
        courseId,
        batchIds,
      });
    }

    setGroups(getCourseGroups());
    resetForm();
  }

  function handleEdit(group: CourseGroup) {
    setEditingGroup(group);
    setGroupName(group.groupName);
    setCourseId(group.courseId);
    setBatchIds([...group.batchIds]);
    setShowForm(true);
  }

  function handleDelete(group: CourseGroup) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${group.groupName}?`
    );

    if (!confirmed) return;

    const deleted = deleteCourseGroup(group.id);

    if (!deleted) {
      alert(
        "This Course Group cannot be deleted because it has Attendance records."
      );
      return;
    }

    setGroups(getCourseGroups());
  }

  const filteredGroups = groups.filter((group) => {
    const query = search.toLowerCase();

    const course = courses.find(
      (item) => item.id === group.courseId
    );

    const groupBatches = batches.filter((batch) =>
      group.batchIds.includes(batch.id)
    );

    return (
      group.groupName.toLowerCase().includes(query) ||
      (course?.courseName.toLowerCase().includes(query) ?? false) ||
      groupBatches.some((batch) =>
        batch.batchName.toLowerCase().includes(query)
      )
    );
  });

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Course Group Management
          </h1>

          <p className="text-gray-500 mt-1">
            Manage combined classes with multiple batches.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          disabled={courses.length === 0 || batches.length === 0}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white px-4 py-2.5 rounded-lg"
        >
          <Plus size={18} />
          Create Course Group
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Groups</p>
              <h2 className="text-3xl font-bold mt-2">
                {groups.length}
              </h2>
            </div>

            <Layers size={26} className="text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Courses</p>
              <h2 className="text-3xl font-bold mt-2">
                {courses.length}
              </h2>
            </div>

            <BookOpen size={26} className="text-purple-600" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Available Batches</p>
              <h2 className="text-3xl font-bold mt-2">
                {batches.length}
              </h2>
            </div>

            <Users size={26} className="text-green-600" />
          </div>
        </div>

      </div>

      {/* Requirements */}
      {(courses.length === 0 || batches.length === 0) && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-xl">
          {courses.length === 0 && (
            <p>Please create a Course before creating a Course Group.</p>
          )}

          {batches.length === 0 && (
            <p>Please create at least one Batch before creating a Course Group.</p>
          )}
        </div>
      )}

      {/* Search */}
      <div className="bg-white p-4 rounded-xl shadow-sm border">
        <div className="relative">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by group, course or batch..."
            className="w-full border rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border">

          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-gray-800">
              {editingGroup ? "Edit Course Group" : "Create Course Group"}
            </h2>

            <button onClick={resetForm}>
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Group Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Group Name *
              </label>

              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="Example: Internet Programming Combined Class"
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Course Selection */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Select Course *
              </label>

              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full border rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Choose a Course</option>

                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.courseCode} - {course.courseName}
                  </option>
                ))}
              </select>
            </div>

            {/* Batch Selection */}
            <div>
              <label className="block text-sm font-medium mb-3">
                Select Batches *
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">

                {batches.map((batch) => {
                  const selected = batchIds.includes(batch.id);

                  return (
                    <label
                      key={batch.id}
                      className={`flex items-center gap-3 border rounded-lg p-4 cursor-pointer ${
                        selected
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => handleBatchSelection(batch.id)}
                        className="w-4 h-4 accent-blue-600"
                      />

                      <div>
                        <p className="font-medium text-gray-800">
                          {batch.batchName}
                        </p>

                        <p className="text-xs text-gray-500">
                          {batch.department} | {batch.semester}
                        </p>
                      </div>
                    </label>
                  );
                })}

              </div>

              <p className="text-sm text-blue-600 mt-3">
                {batchIds.length} Batch(es) selected
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg"
              >
                {editingGroup ? "Update Group" : "Save Group"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2.5 rounded-lg"
              >
                Cancel
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Group List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {filteredGroups.map((group) => {
          const course = courses.find(
            (item) => item.id === group.courseId
          );

          const groupBatches = batches.filter((batch) =>
            group.batchIds.includes(batch.id)
          );

          return (
            <div
              key={group.id}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex justify-between items-start gap-3">

                <div>
                  <h3 className="text-lg font-bold text-gray-800">
                    {group.groupName}
                  </h3>

                  <p className="text-sm text-blue-600 mt-1">
                    {course?.courseCode} - {course?.courseName || "Course not found"}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(group)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Edit Group"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    onClick={() => handleDelete(group)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete Group"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

              </div>

              <div className="border-t mt-5 pt-4">

                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-3">
                  <Users size={17} />
                  Included Batches ({groupBatches.length})
                </div>

                <div className="flex flex-wrap gap-2">
                  {groupBatches.map((batch) => (
                    <span
                      key={batch.id}
                      className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-sm"
                    >
                      {batch.batchName}
                    </span>
                  ))}
                </div>

              </div>
            </div>
          );
        })}

      </div>

      {filteredGroups.length === 0 && (
        <div className="bg-white text-center py-12 rounded-xl border">
          <Layers size={40} className="mx-auto text-gray-300 mb-3" />

          <h3 className="font-medium text-gray-700">
            No Course Groups Found
          </h3>

          <p className="text-sm text-gray-500 mt-1">
            Create your first Course Group to manage combined classes.
          </p>
        </div>
      )}

    </div>
  );
}