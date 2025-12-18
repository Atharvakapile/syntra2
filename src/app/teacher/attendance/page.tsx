// app/(teacher)/attendance/page.tsx  (or wherever your page component lives)
"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "../sidebar/page"; // adjust path if needed

// ----------------------------- Types -----------------------------
interface AssignmentRow {
  assignment_id?: string;
  grade_id?: string;
  grade_name?: string | null;
  section_id?: string | null;
  section_name?: string | null;
  subject_id?: string | null;
  subject_name?: string | null;
}

interface Student {
  id: string;
  name: string;
  roll_no?: string;
  profile_image_url?: string;
}

interface ShareRequest {
  _id: string;
  from_teacher_id: string;
  to_teacher_id: string;
  date?: string;
  source_subject_id?: string;
  target_subject_id?: string;
  grade_id?: string;
  section_id?: string;
  slot_id?: string | null;
  status?: string;
  note?: string | null;
}

interface ShareTeacher {
  id: string;
  name: string;
  email?: string;
  profile_image_url?: string;
}

// ----------------------------- API WRAPPER -----------------------------
async function api<T>(url: string, method = "GET", body: any = null): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("teacher_token") : null;

  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
    body: body ? JSON.stringify(body) : null,
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`${res.status}: ${txt}`);
  }

  return res.json();
}

// ----------------------------- Component -----------------------------
export default function TeacherAttendancePage() {
  // Selectors
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [gradeId, setGradeId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [slotId, setSlotId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Students + Attendance
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] =
    useState<Record<string, "present" | "absent" | "late" | null>>({});

  // Share data
  const [pendingShares, setPendingShares] = useState<ShareRequest[]>([]);
  const [shareOpen, setShareOpen] = useState(false);

  // Fetchable teacher list
  const [shareTeachers, setShareTeachers] = useState<ShareTeacher[]>([]);
  const [shareToTeacher, setShareToTeacher] = useState("");

  // Subject list for sharing (fetched from backend)
  const [shareSubjectList, setShareSubjectList] = useState<{ id: string; name: string }[]>([]);
  const [shareTargetSubject, setShareTargetSubject] = useState("");

  const [shareNote, setShareNote] = useState("");

  // ----------------------------- Load Assignments -----------------------------
  useEffect(() => {
    api<AssignmentRow[]>("/api/teacher/attendance/assignments")
      .then(setAssignments)
      .catch((err) => console.error("Assignment load error:", err));
  }, []);

  // ----------------------------- Load Students -----------------------------
  useEffect(() => {
    if (!gradeId || !sectionId) return;

    api<Student[]>(`/api/teacher/attendance/students?grade_id=${gradeId}&section_id=${sectionId}`)
      .then((studs) => {
        setStudents(studs);
        const map: Record<string, any> = {};
        studs.forEach((s) => (map[s.id] = null));
        setAttendance(map);
      })
      .catch((e) => console.error("Student load error:", e));
  }, [gradeId, sectionId]);

  // ----------------------------- Load Attendance Records -----------------------------
  useEffect(() => {
    if (!gradeId || !sectionId || !subjectId) return;

    let url = `/api/teacher/attendance/record?date=${date}&grade_id=${gradeId}&section_id=${sectionId}&subject_id=${subjectId}`;
    if (slotId) url += `&slot_id=${slotId}`;

    api<any[]>(url)
      .then((records) => {
        const map: Record<string, any> = {};
        students.forEach((s) => (map[s.id] = null));
        records.forEach((r) => (map[r.student_id] = r.status));
        setAttendance(map);
      })
      .catch(() => {});
  }, [gradeId, sectionId, subjectId, slotId, date, students.length]);

  // ----------------------------- Load Shares -----------------------------
  useEffect(() => {
    api<ShareRequest[]>("/api/teacher/attendance/shares")
      .then(setPendingShares)
      .catch(() => {});
  }, []);

  // ----------------------------- Fetch Teachers for Share -----------------------------
  useEffect(() => {
    // fetch teacher list only when modal opens and grade+section selected
    if (!shareOpen || !gradeId || !sectionId) return;

    api<ShareTeacher[]>(
      `/api/teacher/attendance/share/teachers?grade_id=${encodeURIComponent(gradeId)}&section_id=${encodeURIComponent(sectionId)}`
    )
      .then(setShareTeachers)
      .catch(() => {});
  }, [shareOpen, gradeId, sectionId]);

  // ----------------------------- Fetch Subjects for Share (Option 2) -----------------------------
  useEffect(() => {
    if (!shareOpen || !gradeId || !sectionId) return;

    api<{ id: string; name: string }[]>(
      `/api/teacher/attendance/share/subjects?grade_id=${encodeURIComponent(gradeId)}&section_id=${encodeURIComponent(sectionId)}`
    )
      .then((subs) => {
        // exclude current subject on client side
        const filtered = subs.filter((s) => s.id !== subjectId);
        setShareSubjectList(filtered);
      })
      .catch(() => {});
  }, [shareOpen, gradeId, sectionId, subjectId]);

  // ----------------------------- Toggle Attendance -----------------------------
  function toggleAttendance(studentId: string, status: "present" | "absent" | "late") {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === status ? null : status,
    }));
  }

  // ----------------------------- Save Attendance -----------------------------
  async function saveAttendance() {
    if (!gradeId || !sectionId || !subjectId) return alert("Select grade, section and subject");

    const payload = {
      grade_id: gradeId,
      section_id: sectionId,
      subject_id: subjectId,
      slot_id: slotId || null,
      date,
      records: Object.entries(attendance)
        .filter(([_, v]) => v)
        .map(([student_id, status]) => ({ student_id, status })),
    };

    try {
      await api("/api/teacher/attendance/mark", "POST", payload);
      alert("Attendance Saved");
    } catch (e: any) {
      alert("Save failed: " + e.message);
    }
  }

  // ----------------------------- Share Attendance -----------------------------
  async function submitShare() {
    if (!shareToTeacher || !shareTargetSubject) return alert("Select teacher + subject");

    const payload = {
      to_teacher_id: shareToTeacher,
      date,
      source_subject_id: subjectId,
      target_subject_id: shareTargetSubject,
      grade_id: gradeId,
      section_id: sectionId,
      slot_id: slotId || null,
      original_record_ids: [],
      note: shareNote,
    };

    try {
      await api("/api/teacher/attendance/share", "POST", payload);
      alert("Share Request Sent");
      setShareOpen(false);
    } catch (e: any) {
      alert("Share failed: " + e.message);
    }
  }

  async function approveShare(id: string) {
    try {
      await api(`/api/teacher/attendance/share/${id}/respond`, "POST", { action: "approve" });
      setPendingShares((prev) => prev.filter((p) => p._id !== id));
      alert("Approved");
    } catch (e: any) {
      alert("Error: " + e.message);
    }
  }

  async function rejectShare(id: string) {
    try {
      await api(`/api/teacher/attendance/share/${id}/respond`, "POST", { action: "reject" });
      setPendingShares((prev) => prev.filter((p) => p._id !== id));
      alert("Rejected");
    } catch (e: any) {
      alert("Error: " + e.message);
    }
  }

  // ----------------------------- Options Picklists -----------------------------
  const gradeOptions = Array.from(new Map(assignments.map((a) => [a.grade_id, a.grade_name])).entries()).map(
    ([id, name]) => ({ id, name })
  );

  const sectionOptions = assignments
    .filter((a) => a.grade_id === gradeId && a.section_id)
    .map((a) => ({ id: a.section_id!, name: a.section_name || a.section_id }));

  const subjectOptions = assignments
    .filter((a) => a.grade_id === gradeId && a.section_id === sectionId && a.subject_id)
    .map((a) => ({ id: a.subject_id!, name: a.subject_name || a.subject_id }));

  // ----------------------------- Render -----------------------------
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar (left) */}
      <aside className="w-64">
        <Sidebar />
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <h1 className="text-2xl font-semibold">Teacher Attendance</h1>

          {/* Selectors */}
          <div className="p-4 bg-white rounded shadow">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <select
                className="border p-2 rounded"
                value={gradeId}
                onChange={(e) => {
                  setGradeId(e.target.value);
                  setSectionId("");
                  setSubjectId("");
                }}
              >
                <option value="">Select grade</option>
                {gradeOptions.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>

              <select
                className="border p-2 rounded"
                value={sectionId}
                onChange={(e) => {
                  setSectionId(e.target.value);
                  setSubjectId("");
                }}
              >
                <option value="">Select section</option>
                {sectionOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <select className="border p-2 rounded" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                <option value="">Select subject</option>
                {subjectOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <input type="date" className="border p-2 rounded" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>

            <div className="mt-3">
              <input
                className="border p-2 rounded w-full md:w-1/3"
                placeholder="Slot ID (optional)"
                value={slotId}
                onChange={(e) => setSlotId(e.target.value)}
              />
            </div>
          </div>

          {/* Attendance list */}
          <div className="bg-white rounded shadow">
            <div className="p-4 border-b flex justify-between">
              <div>Students: {students.length}</div>

              <div className="flex gap-2">
                <button
                  className="px-3 py-1 bg-gray-200 rounded"
                  onClick={() => {
                    const m: any = {};
                    students.forEach((s) => (m[s.id] = "present"));
                    setAttendance(m);
                  }}
                >
                  All Present
                </button>
                <button
                  className="px-3 py-1 bg-gray-200 rounded"
                  onClick={() => {
                    const m: any = {};
                    students.forEach((s) => (m[s.id] = "absent"));
                    setAttendance(m);
                  }}
                >
                  All Absent
                </button>
                <button className="px-3 py-1 bg-blue-600 text-white rounded" onClick={saveAttendance}>
                  Save
                </button>
                <button className="px-3 py-1 bg-indigo-600 text-white rounded" onClick={() => setShareOpen(true)}>
                  Share
                </button>
              </div>
            </div>

            {students.length === 0 ? (
              <div className="p-4 text-gray-500">No students</div>
            ) : (
              students.map((s) => (
                <div key={`student-${s.id}`} className="flex items-center p-3 border-b gap-4">
                  <img src={s.profile_image_url || "/avatar.png"} className="w-12 h-12 rounded-full object-cover bg-gray-200" />
                  <div className="flex-1">
                    <div className="font-medium">{s.name}</div>
                    <div className="text-sm text-gray-500">Roll: {s.roll_no || "-"}</div>
                  </div>

                  {(["present", "absent", "late"] as const).map((st) => (
                    <button
                      key={`st-${s.id}-${st}`}
                      className={`px-3 py-1 rounded ${
                        attendance[s.id] === st
                          ? st === "present"
                            ? "bg-green-600 text-white"
                            : st === "absent"
                            ? "bg-red-600 text-white"
                            : "bg-yellow-500 text-white"
                          : "bg-gray-100"
                      }`}
                      onClick={() => toggleAttendance(s.id, st)}
                    >
                      {st[0].toUpperCase() + st.slice(1)}
                    </button>
                  ))}
                </div>
              ))
            )}
          </div>

          {/* Pending shares */}
          <div className="bg-white p-4 rounded shadow">
            <h3 className="font-semibold mb-3">Pending Share Requests</h3>

            {pendingShares.length === 0 ? (
              <div className="text-gray-500">No pending requests</div>
            ) : (
              pendingShares.map((s) => (
                <div key={`share-${s._id}`} className="p-3 border rounded flex justify-between mb-2">
                  <div>
                    <div className="font-medium">From: {s.from_teacher_id}</div>
                    <div className="text-sm text-gray-600">
                      {s.source_subject_id} → {s.target_subject_id}
                    </div>
                    <div className="text-xs text-gray-500">{s.date}</div>
                  </div>

                  <div className="flex gap-2">
                    <button className="px-3 py-1 bg-red-600 text-white rounded" onClick={() => rejectShare(s._id)}>
                      Reject
                    </button>
                    <button className="px-3 py-1 bg-green-600 text-white rounded" onClick={() => approveShare(s._id)}>
                      Approve
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Share Modal */}
      {shareOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded w-full max-w-lg space-y-4">
            <h3 className="font-semibold">Share Attendance</h3>

            <select className="border p-2 rounded w-full" value={shareToTeacher} onChange={(e) => setShareToTeacher(e.target.value)}>
              <option value="">Select Teacher</option>
              {shareTeachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} {t.email ? `(${t.email})` : ""}
                </option>
              ))}
            </select>

            <select className="border p-2 rounded w-full" value={shareTargetSubject} onChange={(e) => setShareTargetSubject(e.target.value)}>
              <option value="">Select Target Subject</option>
              {shareSubjectList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <textarea className="border p-2 rounded w-full" placeholder="Note (optional)" value={shareNote} onChange={(e) => setShareNote(e.target.value)} />

            <div className="flex justify-end gap-2">
              <button className="px-4 py-2 bg-gray-300 rounded" onClick={() => setShareOpen(false)}>
                Cancel
              </button>

              <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={submitShare}>
                Share
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
