"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Pencil, Trash2 } from "lucide-react";
import InstituteSidebar from "../sidebar/page";

export default function TeacherManagementPage() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  // Load token
  useEffect(() => {
    const t = localStorage.getItem("institute_token");
    setToken(t);
  }, []);

  // --- FORM STATE ---
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    qualification: "",
    experience_years: "",
    password: "",
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // ---------------- LOAD TEACHERS ----------------
  const fetchTeachers = async () => {
    if (!token) return;

    setLoading(true);
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/api/institute/teachers",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setTeachers(res.data);
    } catch (error) {
      console.error("Error loading teachers:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (token) fetchTeachers();
  }, [token]);

  // ---------------- ADD / UPDATE TEACHER ----------------
  const handleSubmit = async () => {
    try {
      const payload = {
        ...form,
        experience_years:
          form.experience_years === ""
            ? null
            : Number(form.experience_years),
        password: form.password || null,
      };

      if (editingId) {
        await axios.put(
          `http://127.0.0.1:8000/api/institute/teachers/${editingId}`,
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert("Teacher updated successfully");
      } else {
        await axios.post(
          "http://127.0.0.1:8000/api/institute/teachers",
          payload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert("Teacher added successfully");
      }

      // Reset form
      setForm({
        name: "",
        email: "",
        phone: "",
        subject: "",
        qualification: "",
        experience_years: "",
        password: "",
      });
      setEditingId(null);
      fetchTeachers();
    } catch (err) {
      console.error("Save Error:", err);
      alert("Failed to save teacher");
    }
  };

  // ---------------- EDIT TEACHER ----------------
  const startEdit = (teacher: any) => {
    setEditingId(teacher._id);

    setForm({
      name: teacher.name || "",
      email: teacher.email || "",
      phone: teacher.phone || "",
      subject: teacher.subject || "",
      qualification: teacher.qualification || "",
      experience_years:
        teacher.experience_years != null
          ? teacher.experience_years.toString()
          : "",
      password: "",
    });
  };

  // ---------------- DELETE CONFIRM ----------------
  const confirmDelete = async () => {
    if (!deleteId) return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/api/institute/teachers/${deleteId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Teacher deleted");
      setDeleteId(null);
      fetchTeachers();
    } catch (error) {
      console.error(error);
      alert("Failed to delete teacher");
    }
  };

  // ---------------- UI ----------------
  return (
    <div className="flex">
      <InstituteSidebar />

      <div className="flex-1 p-8">
        <h1 className="text-3xl font-semibold mb-6">Teacher Management</h1>

        {/* ADD / EDIT FORM */}
        <div className="bg-white p-6 rounded shadow-md mb-8">
          <h2 className="text-xl font-bold mb-4">
            {editingId ? "Edit Teacher" : "Add New Teacher"}
          </h2>

          {/* MANUAL, STABLE INPUT GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* NAME */}
            <div>
              <label className="block font-medium mb-1">NAME</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                className="w-full border rounded p-2"
              />
            </div>

            {/* EMAIL */}
            <div>
              <label className="block font-medium mb-1">EMAIL</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm({ ...form, email: e.target.value })
                }
                className="w-full border rounded p-2"
              />
            </div>

            {/* PHONE */}
            <div>
              <label className="block font-medium mb-1">PHONE</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value })
                }
                className="w-full border rounded p-2"
              />
            </div>

            {/* SUBJECT */}
            <div>
              <label className="block font-medium mb-1">SUBJECT</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) =>
                  setForm({ ...form, subject: e.target.value })
                }
                className="w-full border rounded p-2"
              />
            </div>

            {/* QUALIFICATION */}
            <div>
              <label className="block font-medium mb-1">
                QUALIFICATION
              </label>
              <input
                type="text"
                value={form.qualification}
                onChange={(e) =>
                  setForm({ ...form, qualification: e.target.value })
                }
                className="w-full border rounded p-2"
              />
            </div>

            {/* EXPERIENCE */}
            <div>
              <label className="block font-medium mb-1">
                EXPERIENCE YEARS
              </label>
              <input
                type="number"
                value={form.experience_years}
                onChange={(e) =>
                  setForm({
                    ...form,
                    experience_years: e.target.value,
                  })
                }
                className="w-full border rounded p-2"
              />
            </div>

            {/* PASSWORD */}
            <div>
              <label className="block font-medium mb-1">PASSWORD</label>
              <input
                type="password"
                placeholder={
                  editingId
                    ? "Leave empty to keep existing password"
                    : "Enter teacher password"
                }
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
                className="w-full border rounded p-2"
              />
            </div>
          </div>

          <button
            onClick={handleSubmit}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            {editingId ? "Save Changes" : "Add Teacher"}
          </button>

          {editingId && (
            <button
              onClick={() => {
                setEditingId(null);
                setForm({
                  name: "",
                  email: "",
                  phone: "",
                  subject: "",
                  qualification: "",
                  experience_years: "",
                  password: "",
                });
              }}
              className="mt-4 ml-4 px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Cancel
            </button>
          )}
        </div>

        {/* TEACHERS LIST */}
        <h2 className="text-2xl font-bold mb-4">Teachers List</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="w-full border">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">Name</th>
                <th className="p-2 border">Email</th>
                <th className="p-2 border">Subject</th>
                <th className="p-2 border">Phone</th>
                <th className="p-2 border">Actions</th>
              </tr>
            </thead>

            <tbody>
              {teachers.map((t) => (
                <tr key={t._id} className="text-center">
                  <td className="p-2 border">{t.name}</td>
                  <td className="p-2 border">{t.email}</td>
                  <td className="p-2 border">{t.subject}</td>
                  <td className="p-2 border">{t.phone}</td>
                  <td className="p-2 border flex justify-center gap-3">
                    <button
                      onClick={() => startEdit(t)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Pencil size={18} />
                    </button>

                    <button
                      onClick={() => setDeleteId(t._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* DELETE CONFIRM */}
        {deleteId && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-white p-6 rounded shadow-md text-center w-96">
              <h3 className="text-xl font-semibold mb-4">
                Confirm Delete
              </h3>
              <p className="mb-6">
                Are you sure you want to delete this teacher?
              </p>

              <button
                onClick={confirmDelete}
                className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete
              </button>

              <button
                onClick={() => setDeleteId(null)}
                className="ml-4 px-6 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
