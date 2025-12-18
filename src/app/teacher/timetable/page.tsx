"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { Loader2, X } from "lucide-react";
import TeacherSidebar from "../sidebar/page"; // adjust path if necessary

const API = process.env.NEXT_PUBLIC_API_URL || "";
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type ID = string;

interface Slot {
  id: ID;
  name: string;
  start_time?: string;
  end_time?: string;
  order?: number;
  is_break?: boolean;
  _id?: any;
}

interface Subject {
  id: ID;
  name?: string;
  _id?: any;
}

interface Classroom {
  id: ID;
  name?: string;
  _id?: any;
}

interface Grade {
  id: ID;
  name?: string;
  _id?: any;
}

interface Section {
  id: ID;
  name?: string;
  grade_id?: string;
  _id?: any;
}

interface Entry {
  id?: ID;
  day: string;
  slot_id: ID;
  subject_id?: ID | null;
  classroom_id?: ID | null;
  grade_id?: ID | null;
  section_id?: ID | null;
  academic_year?: string;
  teacher_id?: string | null;
  can_edit?: boolean;
  _id?: any;
}

/**
 * Teacher Timetable page compatible with the backend you provided.
 * - Honors /api/teacher/collab/can-edit?grade_id=... for permission.
 * - Uses POST /timetable/entries, PATCH /timetable/entries/{id}, DELETE /timetable/entries/{id}.
 */
export default function TeacherTimetablePage(): JSX.Element {
  const [loading, setLoading] = useState(false);
  const [refsLoading, setRefsLoading] = useState(false);

  const [slots, setSlots] = useState<Slot[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);

  const [academicYear, setAcademicYear] = useState<string>("2025-2026");
  const [gradeId, setGradeId] = useState<ID>("");
  const [sectionId, setSectionId] = useState<ID>("");
  const [viewMode, setViewMode] = useState<"calendar" | "table">("calendar");

  // permission related
  const [editorMode, setEditorMode] = useState<boolean>(false);
  const [permissionChecked, setPermissionChecked] = useState<boolean>(false);

  // modal + UI state
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [modalEntry, setModalEntry] = useState<Partial<Entry> | null>(null);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const token = typeof window !== "undefined" ? localStorage.getItem("teacher_token") : null;
  const authHeader = { headers: { Authorization: token ? `Bearer ${token}` : "" } };

  const safeError = (err: unknown) =>
    axios.isAxiosError(err)
      ? (err.response?.data as any)?.detail || JSON.stringify(err.response?.data || err.message)
      : String(err);

  const normalize = <T extends { id?: any; _id?: any }>(arr: any[]): T[] =>
    (arr || []).map((it) => ({ ...it, id: it.id ?? (it._id ? String(it._id) : undefined) })) as T[];

  // Load refs on mount
  useEffect(() => {
    if (!token) return;
    (async () => {
      setRefsLoading(true);
      try {
        const [slotsRes, subsRes, classesRes, gradesRes, sectionsRes] = await Promise.all([
          axios.get(`${API}/api/teacher/timetable/slots`, authHeader).catch(() => ({ data: [] })),
          axios.get(`${API}/api/teacher/subjects`, authHeader).catch(() => ({ data: [] })),
          axios.get(`${API}/api/teacher/classrooms`, authHeader).catch(() => ({ data: [] })),
          axios.get(`${API}/api/teacher/grades`, authHeader).catch(() => ({ data: [] })),
          axios.get(`${API}/api/teacher/sections`, authHeader).catch(() => ({ data: [] })),
        ]);

        setSlots(normalize<Slot>(slotsRes.data || []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
        setSubjects(normalize<Subject>(subsRes.data || []));
        setClassrooms(normalize<Classroom>(classesRes.data || []));
        setGrades(normalize<Grade>(gradesRes.data || []));
        setSections(normalize<Section>(sectionsRes.data || []));
      } catch (err) {
        console.error("Reference load failed:", safeError(err));
        alert("Failed loading reference data: " + safeError(err));
      } finally {
        setRefsLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Check collaborator permission for selected grade (or global if no grade)
  useEffect(() => {
    if (!token) return;
    (async () => {
      setPermissionChecked(false);
      try {
        const q = gradeId ? `?grade_id=${encodeURIComponent(String(gradeId))}` : "";
        const res = await axios.get(`${API}/api/teacher/collab/can-edit${q}`, authHeader);
        setEditorMode(Boolean(res.data?.can_edit));
      } catch (err) {
        console.error("Permission check failed:", safeError(err));
        setEditorMode(false);
      } finally {
        setPermissionChecked(true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, gradeId]);

  // Load entries
  async function loadEntries() {
    if (!token) return alert("Not authenticated");
    try {
      setLoading(true);
      const params: any = { academic_year: academicYear };
      if (gradeId) params.grade_id = gradeId;
      if (sectionId) params.section_id = sectionId;

      const { data } = await axios.get(`${API}/api/teacher/timetable/view`, {
        ...authHeader,
        params,
      });

      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Load entries error:", safeError(err));
      alert("Failed to load timetable: " + safeError(err));
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }

  // lookup maps
  const subjectMap = Object.fromEntries(subjects.map((s) => [String(s.id), s.name || s.id]));
  const roomMap = Object.fromEntries(classrooms.map((c) => [String(c.id), c.name || c.id]));
  const gradeMap = Object.fromEntries(grades.map((g) => [String(g.id), g.name || g.id]));
  const sectionMapObj = Object.fromEntries(sections.map((s) => [String(s.id), s]));

  const getSubjectName = (id?: ID | null) => (id ? subjectMap[String(id)] ?? String(id) : "—");
  const getRoomName = (id?: ID | null) => (id ? roomMap[String(id)] ?? String(id) : "—");
  const getGradeName = (id?: ID | null) => (id ? gradeMap[String(id)] ?? String(id) : "—");
  const getSectionName = (id?: ID | null) => (id ? sectionMapObj[String(id)]?.name ?? String(id) : "—");

  const visibleSections = gradeId ? sections.filter((s) => String(s.grade_id) === String(gradeId)) : sections;

  // Build calendar map properly: day -> slotId -> entry
  const calendarMap = React.useMemo(() => {
    const map: Record<string, Record<string, Entry>> = {};
    for (const d of DAYS) map[d] = {};
    for (const e of entries) {
      if (!e) continue;
      const day = e.day || "Monday";
      if (!map[day]) map[day] = {};
      map[day][String(e.slot_id)] = e;
    }
    return map;
  }, [entries]);

  // CSV export
  const exportCSV = () => {
    if (!entries.length) return alert("No entries to export.");
    const header = ["Day", "Slot", "Subject", "Room", "Grade", "Section", "Year"];
    const rows = entries.map((e) => {
      const slot = slots.find((s) => String(s.id) === String(e.slot_id));
      return [
        e.day,
        slot ? `${slot.name} (${slot.start_time ?? ""}-${slot.end_time ?? ""})` : e.slot_id,
        getSubjectName(e.subject_id),
        getRoomName(e.classroom_id),
        getGradeName(e.grade_id),
        getSectionName(e.section_id),
        e.academic_year || "",
      ];
    });
    const csv =
      header.join(",") +
      "\n" +
      rows.map((r) => r.map((q) => `"${String(q).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    const url = URL.createObjectURL(blob);
    a.href = url;
    a.download = `teacher_timetable_${academicYear}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Modal operations
  function openCreateModal(slotId?: string, day?: string) {
    if (!editorMode) {
      alert("You do not have permission to create timetable entries for this grade.");
      return;
    }
    setModalMode("create");
    setModalEntry({
      day: day ?? DAYS[0],
      slot_id: slotId ?? (slots[0]?.id ?? ""),
      subject_id: undefined,
      classroom_id: undefined,
      grade_id: gradeId || undefined,
      section_id: sectionId || undefined,
      academic_year: academicYear,
    });
    setShowModal(true);
  }

  function openEditModal(entry: Entry) {
    if (!editorMode) {
      alert("You do not have permission to edit timetable entries for this grade.");
      return;
    }
    // backend controls actual permission; frontend will still call patch and show errors if unauthorized
    setModalMode("edit");
    setModalEntry({ ...entry });
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setModalEntry(null);
    setModalSubmitting(false);
  }

  async function submitModal() {
    if (!modalEntry) return;
    if (!token) return alert("Not authenticated");

    // basic validation
    if (!modalEntry.slot_id || !modalEntry.day || !modalEntry.academic_year) {
      return alert("Please provide day, slot and academic year.");
    }

    try {
      setModalSubmitting(true);
      if (modalMode === "create") {
        const payload = {
          day: modalEntry.day,
          slot_id: modalEntry.slot_id,
          subject_id: modalEntry.subject_id ?? undefined,
          classroom_id: modalEntry.classroom_id ?? undefined,
          grade_id: modalEntry.grade_id ?? undefined,
          section_id: modalEntry.section_id ?? undefined,
          academic_year: modalEntry.academic_year,
        };
        await axios.post(`${API}/api/teacher/timetable/entries`, payload, authHeader);
        await loadEntries();
        closeModal();
      } else {
        const id = modalEntry.id ?? modalEntry._id;
        if (!id) throw new Error("Missing entry id for update");
        const payload: any = {
          ...(modalEntry.subject_id !== undefined ? { subject_id: modalEntry.subject_id } : {}),
          ...(modalEntry.classroom_id !== undefined ? { classroom_id: modalEntry.classroom_id } : {}),
          ...(modalEntry.slot_id !== undefined ? { slot_id: modalEntry.slot_id } : {}),
          ...(modalEntry.day !== undefined ? { day: modalEntry.day } : {}),
          ...(modalEntry.grade_id !== undefined ? { grade_id: modalEntry.grade_id } : {}),
          ...(modalEntry.section_id !== undefined ? { section_id: modalEntry.section_id } : {}),
          ...(modalEntry.academic_year !== undefined ? { academic_year: modalEntry.academic_year } : {}),
        };
        // use PATCH as backend expects
        await axios.patch(`${API}/api/teacher/timetable/entries/${id}`, payload, authHeader);
        await loadEntries();
        closeModal();
      }
    } catch (err) {
      console.error("Submit modal error:", safeError(err));
      alert("Failed to save: " + safeError(err));
    } finally {
      setModalSubmitting(false);
    }
  }

  async function confirmDelete(id: string) {
    if (!editorMode) return alert("Not permitted");
    if (!confirm("Delete this timetable entry?")) return;
    try {
      setDeleteSubmitting(true);
      await axios.delete(`${API}/api/teacher/timetable/entries/${id}`, authHeader);
      await loadEntries();
    } catch (err) {
      alert("Delete failed: " + safeError(err));
    } finally {
      setDeleteSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <TeacherSidebar />

      <main className="flex-1 p-8">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-semibold">My Timetable</h1>
            <p className="text-sm text-gray-600 mt-1">View your timetable. Create and edit are available only if you have collaborator edit permissions for the selected grade.</p>

            {permissionChecked && (
              <div className={`mt-3 p-3 rounded text-sm ${editorMode ? "bg-green-50 text-green-800 border border-green-200" : "bg-yellow-50 text-yellow-800 border border-yellow-200"}`}>
                {editorMode
                  ? "Editing enabled for the selected grade."
                  : "Read-only — you do not have editing permissions for the selected grade."}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setViewMode("calendar")} className={`px-3 py-2 rounded ${viewMode === "calendar" ? "bg-indigo-600 text-white" : "bg-white border"}`}>Calendar</button>
            <button onClick={() => setViewMode("table")} className={`px-3 py-2 rounded ${viewMode === "table" ? "bg-indigo-600 text-white" : "bg-white border"}`}>Table</button>
          </div>
        </div>

        <section className="bg-white rounded shadow p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
            <div className="col-span-2">
              <label className="text-xs text-gray-600">Academic Year</label>
              <input value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="w-full mt-1 border rounded px-3 py-2" />
            </div>

            <div>
              <label className="text-xs text-gray-600">Grade</label>
              <select value={gradeId} onChange={(e) => { setGradeId(e.target.value); setSectionId(""); }} className="w-full mt-1 border rounded px-3 py-2">
                <option value="">All Grades</option>
                {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-600">Section</label>
              <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className="w-full mt-1 border rounded px-3 py-2">
                <option value="">All Sections</option>
                {visibleSections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <div className="flex gap-2">
              <button onClick={loadEntries} className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2">
                {loading ? <Loader2 className="animate-spin h-4 w-4" /> : "Load"}
              </button>
              <button onClick={exportCSV} className="bg-gray-800 text-white px-4 py-2 rounded" disabled={!entries.length}>Export CSV</button>
            </div>

            <div className="col-span-full text-sm text-gray-500">{refsLoading ? "Loading reference…" : `${slots.length} slots • ${subjects.length} subjects • ${classrooms.length} rooms`}</div>
          </div>
        </section>

        <section>
          {viewMode === "calendar" ? (
            <div className="bg-white rounded shadow p-4 overflow-auto">
              {entries.length === 0 ? (
                <div className="text-center py-10 text-gray-500">{loading ? "Loading timetable…" : "No timetable entries loaded. Use filters and press Load."}</div>
              ) : slots.length === 0 ? (
                <div className="text-red-600">No time slots defined. Please ask an administrator to create them.</div>
              ) : (
                <div className="grid" style={{ gridTemplateColumns: `200px repeat(${DAYS.length}, minmax(180px, 1fr))` }}>
                  <div className="p-2 border font-bold bg-gray-50">Slot / Day</div>
                  {DAYS.map((d) => <div key={d} className="p-2 border text-center font-bold bg-gray-50">{d}</div>)}

                  {slots.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((slot) => (
                    <React.Fragment key={String(slot.id)}>
                      <div className="p-3 border bg-white">
                        <div className="font-semibold">{slot.name}</div>
                        <div className="text-xs text-gray-500">{slot.start_time ?? ""}{slot.start_time ? " – " : ""}{slot.end_time ?? ""}</div>
                        {slot.is_break ? <div className="text-sm text-red-600 mt-1">Break</div> : null}
                      </div>

                      {DAYS.map((day) => {
                        const e = calendarMap[day]?.[String(slot.id)];
                        return (
                          <div key={`${day}-${String(slot.id)}`} className="p-3 border min-h-[64px] relative">
                            {e ? (
                              <div className="space-y-1">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <div className="text-sm font-semibold">{getSubjectName(e.subject_id)}</div>
                                    <div className="text-xs text-gray-600">{getRoomName(e.classroom_id)}</div>
                                    <div className="text-xs text-gray-600">
                                      <span className="font-medium">{getGradeName(e.grade_id)}</span>
                                      {e.section_id ? ` • ${getSectionName(e.section_id)}` : ""}
                                    </div>
                                  </div>

                                  {editorMode ? (
                                    <div className="flex flex-col gap-2 ml-2">
                                      <button onClick={() => openEditModal(e)} className="text-indigo-600 text-xs underline">Edit</button>
                                      <button onClick={() => confirmDelete(String(e.id ?? e._id))} className="text-red-600 text-xs underline">Delete</button>
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between text-gray-300">
                                <div>—</div>
                                {editorMode ? (
                                  <button onClick={() => openCreateModal(String(slot.id), day)} className="text-indigo-600 text-xs underline">Add</button>
                                ) : null}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded shadow p-4 overflow-auto">
              {entries.length === 0 ? (
                <div className="text-center text-gray-500 py-8">{loading ? "Loading…" : "No entries to display."}</div>
              ) : (
                <table className="min-w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-2 border text-left">Day</th>
                      <th className="p-2 border text-left">Slot</th>
                      <th className="p-2 border text-left">Subject</th>
                      <th className="p-2 border text-left">Room</th>
                      <th className="p-2 border text-left">Grade</th>
                      <th className="p-2 border text-left">Section</th>
                      <th className="p-2 border text-left">Year</th>
                      {editorMode && <th className="p-2 border text-left">Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((e) => {
                      const slot = slots.find((s) => String(s.id) === String(e.slot_id));
                      return (
                        <tr key={e.id ?? (e._id ?? `${e.day}-${e.slot_id}`)}>
                          <td className="p-2 border align-top">{e.day}</td>
                          <td className="p-2 border align-top">{slot ? `${slot.name} (${slot.start_time ?? ""}-${slot.end_time ?? ""})` : e.slot_id}</td>
                          <td className="p-2 border align-top">{getSubjectName(e.subject_id)}</td>
                          <td className="p-2 border align-top">{getRoomName(e.classroom_id)}</td>
                          <td className="p-2 border align-top">{getGradeName(e.grade_id)}</td>
                          <td className="p-2 border align-top">{getSectionName(e.section_id)}</td>
                          <td className="p-2 border align-top">{e.academic_year ?? "—"}</td>
                          {editorMode && (
                            <td className="p-2 border align-top">
                              <div className="flex gap-2">
                                <button onClick={() => openEditModal(e)} className="text-indigo-600 underline text-xs">Edit</button>
                                <button onClick={() => confirmDelete(String(e.id ?? e._id))} className="text-red-600 underline text-xs">Delete</button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Modal */}
      {showModal && modalEntry && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
          <div className="absolute inset-0 bg-black opacity-30" onClick={closeModal} />
          <div className="relative bg-white rounded shadow-lg w-full max-w-2xl p-6 z-60">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{modalMode === "create" ? "Create timetable entry" : "Edit timetable entry"}</h2>
              <button className="p-2" onClick={closeModal} aria-label="Close"><X className="h-5 w-5" /></button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-600">Day</label>
                <select value={modalEntry.day} onChange={(e) => setModalEntry({ ...modalEntry, day: e.target.value })} className="w-full mt-1 border rounded px-3 py-2">
                  {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-600">Slot</label>
                <select value={String(modalEntry.slot_id ?? "")} onChange={(e) => setModalEntry({ ...modalEntry, slot_id: e.target.value })} className="w-full mt-1 border rounded px-3 py-2">
                  <option value="">Select slot</option>
                  {slots.map((s) => <option key={s.id} value={s.id}>{s.name} {s.start_time ? `(${s.start_time}-${s.end_time})` : ""}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-600">Subject</label>
                <select value={String(modalEntry.subject_id ?? "")} onChange={(e) => setModalEntry({ ...modalEntry, subject_id: e.target.value || undefined })} className="w-full mt-1 border rounded px-3 py-2">
                  <option value="">(none)</option>
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-600">Room</label>
                <select value={String(modalEntry.classroom_id ?? "")} onChange={(e) => setModalEntry({ ...modalEntry, classroom_id: e.target.value || undefined })} className="w-full mt-1 border rounded px-3 py-2">
                  <option value="">(none)</option>
                  {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-600">Grade</label>
                <select value={String(modalEntry.grade_id ?? "")} onChange={(e) => setModalEntry({ ...modalEntry, grade_id: e.target.value || undefined })} className="w-full mt-1 border rounded px-3 py-2">
                  <option value="">(none)</option>
                  {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-600">Section</label>
                <select value={String(modalEntry.section_id ?? "")} onChange={(e) => setModalEntry({ ...modalEntry, section_id: e.target.value || undefined })} className="w-full mt-1 border rounded px-3 py-2">
                  <option value="">(none)</option>
                  {(modalEntry.grade_id ? sections.filter((s) => String(s.grade_id) === String(modalEntry.grade_id)) : sections).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-600">Academic year</label>
                <input value={modalEntry.academic_year ?? academicYear} onChange={(e) => setModalEntry({ ...modalEntry, academic_year: e.target.value })} className="w-full mt-1 border rounded px-3 py-2" />
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button onClick={closeModal} className="px-4 py-2 bg-gray-200 rounded">Cancel</button>
              <button onClick={submitModal} disabled={modalSubmitting} className="px-4 py-2 bg-green-600 text-white rounded flex items-center gap-2">
                {modalSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : (modalMode === "create" ? "Create" : "Save")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete spinner */}
      {deleteSubmitting && (
        <div className="fixed inset-0 z-40 flex items-center justify-center">
          <div className="bg-black opacity-30 absolute inset-0" />
          <div className="relative bg-white rounded p-4 shadow">
            <div className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              <div>Deleting…</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
