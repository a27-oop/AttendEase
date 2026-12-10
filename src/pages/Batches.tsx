import { useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Users,
  GraduationCap,
} from "lucide-react";

import type { Batch } from "../types";

import {
  getBatches,
  createBatch,
  updateBatch,
  deleteBatch,
} from "../utils/storage";

export default function Batches() {
  const [batches, setBatches] = useState<Batch[]>(() => getBatches());

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);

  const [batchName, setBatchName] = useState("");
  const [department, setDepartment] = useState("CSE");
  const [semester, setSemester] = useState("");
  const [description, setDescription] = useState("");

  function resetForm() {
    setBatchName("");
    setDepartment("CSE");
    setSemester("");
    setDescription("");
    setEditingBatch(null);
    setShowForm(false);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const trimmedName = batchName.trim();

    if (!trimmedName || !semester.trim()) {
      alert("Please enter Batch Name and Semester.");
      return;
    }

    const duplicate = batches.some(
      (batch) =>
        batch.batchName.toLowerCase() === trimmedName.toLowerCase() &&
        batch.department.toLowerCase() === department.toLowerCase() &&
        batch.id !== editingBatch?.id
    );

    if (duplicate) {
      alert("This Batch already exists in this Department.");
      return;
    }

    if (editingBatch) {
      updateBatch({
        ...editingBatch,
        batchName: trimmedName,
        department,
        semester: semester.trim(),
        description: description.trim(),
      });
    } else {
      createBatch({
        batchName: trimmedName,
        department,
        semester: semester.trim(),
        description: description.trim(),
      });
    }

    setBatches(getBatches());
    resetForm();
  }

  function handleEdit(batch: Batch) {
    setEditingBatch(batch);
    setBatchName(batch.batchName);
    setDepartment(batch.department);
    setSemester(batch.semester);
    setDescription(batch.description || "");
    setShowForm(true);
  }

  function handleDelete(batch: Batch) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${batch.batchName}?`
    );

    if (!confirmed) return;

    const deleted = deleteBatch(batch.id);

    if (!deleted) {
      alert(
        "This Batch cannot be deleted because it is connected to Students, Attendance, or Course Groups."
      );
      return;
    }

    setBatches(getBatches());
  }

  const filteredBatches = batches.filter((batch) => {
    const query = search.toLowerCase();

    return (
      batch.batchName.toLowerCase().includes(query) ||
      batch.department.toLowerCase().includes(query) ||
      batch.semester.toLowerCase().includes(query)
    );
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Batch Management
          </h1>
          <p className="text-gray-500 mt-1">
            Create and manage student batches.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg"
        >
          <Plus size={18} />
          Add New Batch
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Batches</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {batches.length}
              </h2>
            </div>

            <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
              <Users size={25} />
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Departments</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {new Set(batches.map((batch) => batch.department)).size}
              </h2>
            </div>

            <div className="bg-purple-100 text-purple-600 p-3 rounded-lg">
              <GraduationCap size={25} />
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="relative">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by batch name, department or semester..."
            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-gray-800">
              {editingBatch ? "Edit Batch" : "Create New Batch"}
            </h2>

            <button
              onClick={resetForm}
              className="text-gray-500 hover:text-red-500"
            >
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Batch Name *
                </label>

                <input
                  type="text"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  placeholder="Example: Batch 50"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department *
                </label>

                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="CSE">CSE</option>
                  <option value="EEE">EEE</option>
                  <option value="BBA">BBA</option>
                  <option value="ECE">ECE</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Semester *
                </label>

                <input
                  type="text"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  placeholder="Example: 7th Semester"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>

                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg"
              >
                {editingBatch ? "Update Batch" : "Save Batch"}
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

      {/* Batch List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">
            All Batches ({filteredBatches.length})
          </h2>
        </div>

        {filteredBatches.length === 0 ? (
          <div className="text-center py-12 px-4">
            <Users size={40} className="mx-auto text-gray-300 mb-3" />

            <h3 className="text-gray-700 font-medium">
              No batches found
            </h3>

            <p className="text-gray-500 text-sm mt-1">
              Create your first batch using the Add New Batch button.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 text-sm">
                <tr>
                  <th className="px-5 py-4">Batch Name</th>
                  <th className="px-5 py-4">Department</th>
                  <th className="px-5 py-4">Semester</th>
                  <th className="px-5 py-4">Description</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredBatches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-800">
                      {batch.batchName}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {batch.department}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {batch.semester}
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {batch.description || "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(batch)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Edit Batch"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(batch)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete Batch"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}