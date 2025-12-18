"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Pencil, Trash2, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import InstituteSidebar from "../sidebar/page";

const API = process.env.NEXT_PUBLIC_API_URL || "";

// normalize ids
const normalize = (arr: any[]) =>
  arr.map((x) => ({
    ...x,
    id: x.id || x._id || x._id?.$oid,
  }));

export default function ManageStudentsPage() {
  const router = useRouter();

  const [students, setStudents] = useState<any[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // master data
  const [departments, setDepartments] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [grades, setGrades] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);

  // edit modal
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [editForm, setEditForm] = useState<any>({});

  // ---------------- AUTH ----------------
  useEffect(() => {
    const t = localStorage.getItem("institute_token");
    if (!t) router.push("/institute/login");
    setToken(t);
  }, [router]);

  // ---------------- LOAD STUDENTS ----------------
  const fetchStudents = async () => {
    if (!token) return;

    try {
      const res = await axios.get(`${API}/api/institute/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(res.data);
    } catch (err) {
      console.error(err);
      alert("Failed to load students");
    }
    setLoading(false);
  };

  // ---------------- LOAD MASTER DATA ----------------
  const loadMaster = async () => {
    if (!token) return;
    const h = { headers: { Authorization: `Bearer ${token}` } };

    const [d, p, g, s] = await Promise.all([
      axios.get(`${API}/api/institute/departments`, h),
      axios.get(`${API}/api/institute/programs`, h),
      axios.get(`${API}/api/institute/grades`, h),
      axios.get(`${API}/api/institute/sections`, h),
    ]);

    setDepartments(normalize(d.data));
    setPrograms(normalize(p.data));
    setGrades(normalize(g.data));
    setSections(normalize(s.data));
  };

  useEffect(() => {
    if (token) {
      fetchStudents();
      loadMaster();
    }
  }, [token]);

  // ---------------- EDIT STUDENT ----------------
  const startEdit = (student: any) => {
    setEditingStudent(student);
    setEditForm(student);
  };

  const saveEdit = async () => {
    if (!editingStudent) return;

    try {
      await axios.put(
        `${API}/api/institute/students/${editingStudent._id}`,
        editForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Student updated");
      setEditingStudent(null);
      fetchStudents();
    } catch (err) {
      console.error(err);
      alert("Update failed");
    }
  };

  // ---------------- DELETE ----------------
  const deleteStudent = async (id: string) => {
    if (!confirm("Delete this student?")) return;

    try {
      await axios.delete(`${API}/api/institute/students/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Student deleted");
      fetchStudents();
    } catch (err) {
      console.error(err);
      alert("Failed to delete");
    }
  };

  if (loading) return <div className="p-10">Loading...</div>;

  // ---------------- FILTERED SECTIONS ----------------
  const filteredSections = editForm.grade_id
    ? sections.filter((s) => s.grade_id === editForm.grade_id)
    : [];

  const admissionYears = Array.from({ length: 20 }, (_, i) => 2025 - i);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <InstituteSidebar />

      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-semibold">Students</h1>

          <button
            onClick={() => router.push("/institute/students/add")}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            <UserPlus size={18} /> Add Student
          </button>
        </div>

        {/* TABLE */}
        <table className="w-full border bg-white text-sm">
          <thead className="bg-gray-200 text-xs uppercase">
            <tr>
              <th className="p-2 border">Name</th>
              <th className="p-2 border">Email</th>
              <th className="p-2 border">Department</th>
              <th className="p-2 border">Program</th>
              <th className="p-2 border">Grade</th>
              <th className="p-2 border">Section</th>
              <th className="p-2 border">Roll</th>
              <th className="p-2 border">Admission</th>
              <th className="p-2 border">Actions</th>
            </tr>
          </thead>

          <tbody>
            {students.map((s) => (
              <tr key={s._id} className="text-center border-b">
                <td className="p-2 border">{s.name}</td>
                <td className="p-2 border">{s.email}</td>
                <td className="p-2 border">{s.department_name || "—"}</td>
                <td className="p-2 border">{s.program_name || "—"}</td>
                <td className="p-2 border">{s.grade_name || "—"}</td>
                <td className="p-2 border">{s.section_name || "—"}</td>
                <td className="p-2 border">{s.roll_number || "—"}</td>
                <td className="p-2 border">{s.admission_year || "—"}</td>

                <td className="p-2 border flex justify-center gap-3">
                  <button
                    onClick={() => startEdit(s)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    onClick={() => deleteStudent(s._id)}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* EDIT MODAL */}
        {editingStudent && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white p-6 rounded shadow-xl max-w-2xl w-full overflow-y-auto max-h-[90vh]">
              <h2 className="text-xl font-bold mb-4">Edit Student</h2>

              <div className="grid grid-cols-2 gap-4 text-sm">

                {/* Basic */}
                <input
                  className="p-2 border rounded"
                  placeholder="Name"
                  value={editForm.name || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                />
                <input
                  className="p-2 border rounded"
                  placeholder="Phone"
                  value={editForm.phone || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, phone: e.target.value })
                  }
                />

                <input
                  className="p-2 border rounded"
                  placeholder="Gender"
                  value={editForm.gender || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, gender: e.target.value })
                  }
                />

                <input
                  className="p-2 border rounded"
                  type="date"
                  value={editForm.dob || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, dob: e.target.value })
                  }
                />

                <input
                  className="p-2 border rounded col-span-2"
                  placeholder="Address"
                  value={editForm.address || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, address: e.target.value })
                  }
                />

                {/* Parent */}
                <input
                  className="p-2 border rounded"
                  placeholder="Parent Name"
                  value={editForm.parent_name || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, parent_name: e.target.value })
                  }
                />

                <input
                  className="p-2 border rounded"
                  placeholder="Parent Phone"
                  value={editForm.parent_phone || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, parent_phone: e.target.value })
                  }
                />

                {/* Academic */}
                <select
                  className="p-2 border rounded"
                  value={editForm.department_id}
                  onChange={(e) => {
                    const id = e.target.value;
                    const obj = departments.find((x) => x.id === id);
                    setEditForm({
                      ...editForm,
                      department_id: id,
                      department_name: obj?.name || null,
                    });
                  }}
                >
                  <option value="">Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>

                <select
                  className="p-2 border rounded"
                  value={editForm.program_id}
                  onChange={(e) => {
                    const id = e.target.value;
                    const obj = programs.find((x) => x.id === id);
                    setEditForm({
                      ...editForm,
                      program_id: id,
                      program_name: obj?.name || null,
                    });
                  }}
                >
                  <option value="">Program</option>
                  {programs.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>

                <select
                  className="p-2 border rounded"
                  value={editForm.grade_id}
                  onChange={(e) => {
                    const id = e.target.value;
                    const obj = grades.find((x) => x.id === id);
                    setEditForm({
                      ...editForm,
                      grade_id: id,
                      grade_name: obj?.name || null,
                    });
                  }}
                >
                  <option value="">Grade</option>
                  {grades.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>

                <select
                  className="p-2 border rounded"
                  value={editForm.section_id}
                  onChange={(e) => {
                    const id = e.target.value;
                    const obj = sections.find((x) => x.id === id);
                    setEditForm({
                      ...editForm,
                      section_id: id,
                      section_name: obj?.name || null,
                    });
                  }}
                >
                  <option value="">Section</option>
                  {(filteredSections.length ? filteredSections : sections).map(
                    (s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    )
                  )}
                </select>

                <input
                  className="p-2 border rounded"
                  placeholder="Roll Number"
                  value={editForm.roll_number || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, roll_number: e.target.value })
                  }
                />

                <select
                  className="p-2 border rounded"
                  value={editForm.admission_year || ""}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      admission_year: Number(e.target.value),
                    })
                  }
                >
                  <option value="">Admission Year</option>
                  {admissionYears.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              {/* ACTIONS */}
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 bg-gray-600 text-white rounded"
                >
                  Cancel
                </button>

                <button
                  onClick={saveEdit}
                  className="px-4 py-2 bg-blue-600 text-white rounded"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
