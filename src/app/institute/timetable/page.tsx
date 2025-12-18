"use client";

import React, { useEffect, useState, ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { Loader2 } from "lucide-react";

// <-- UPDATE THIS IMPORT PATH TO MATCH YOUR PROJECT -->
import InstituteSidebar from "../sidebar/page"; // <<-- adjust path if needed

/* ---------------------------------------
   CONFIG
----------------------------------------- */
const API = process.env.NEXT_PUBLIC_API_URL || "";

/* ---------------------------------------
   SPEC FILES (use uploaded local paths)
   Developer note: these are local paths from your environment.
----------------------------------------- */
const SPEC_FILE_1 = "/mnt/data/Ims Development Plan - Structured Flow.pdf";
const SPEC_FILE_2 = "/mnt/data/Untitled document (5).pdf";

/* ---------------------------------------
   TYPES
----------------------------------------- */
type ID = string;

interface TimeSlot {
  id: ID;
  name: string;
  start_time: string;
  end_time: string;
  order?: number;
  is_break?: boolean;
  _id?: any;
  [k: string]: any;
}

interface Subject {
  id: ID;
  name?: string;
  code?: string;
  _id?: any;
  [k: string]: any;
}

interface Assignment {
  id: ID;
  teacher_id: ID;
  subject_id: ID;
  grade_id?: ID;
  section_id?: ID;
  classroom_id?: ID | null;
  _id?: any;
  [k: string]: any;
}

interface Classroom {
  id: ID;
  name: string;
  _id?: any;
  [k: string]: any;
}

interface Teacher {
  id: ID;
  name: string;
  _id?: any;
  [k: string]: any;
}

interface Section {
  id: ID;
  name: string;
  grade_id: string;
  _id?: any;
  [k: string]: any;
}

interface Program {
  id: ID;
  name: string;
  _id?: any;
  [k: string]: any;
}

interface Grade {
  id: ID;
  name: string;
  program_id?: string | null;
  _id?: any;
  [k: string]: any;
}

interface PreviewCell {
  id?: ID;
  day: string;
  slot_id: ID;
  subject_id: ID;
  teacher_id: ID;
  classroom_id?: ID | null;
  grade_id?: ID;
  section_id?: ID;
  [k: string]: any;
}

interface Entry {
  id?: ID;
  academic_year?: string;
  grade_id?: string;
  section_id?: string;
  day: string;
  slot_id: ID;
  subject_id?: ID | null;
  teacher_id?: ID | null;
  classroom_id?: ID | null;
  [k: string]: any;
}

/* ---------------------------------------
   CONSTANTS
----------------------------------------- */
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/* ---------------------------------------
   COMPONENT
----------------------------------------- */
export default function TimetableUnifiedPage(): JSX.Element {
  // UI tabs
  const [activeTab, setActiveTab] = useState<"generate" | "view">("generate");

  // Auth / headers
  const token = typeof window !== "undefined" ? localStorage.getItem("institute_token") : null;
  const authHeader = {
    withCredentials: true,
    headers: { Authorization: token ? `Bearer ${token}` : "" },
  };

  // Masters & state
  const [programs, setPrograms] = useState<Program[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);

  // selections
  const [academicYear, setAcademicYear] = useState<string>("2025-2026");
  const [programId, setProgramId] = useState<ID>("");
  const [gradeId, setGradeId] = useState<ID>("");

  // preview + viewer
  const [preview, setPreview] = useState<PreviewCell[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [message, setMessage] = useState<string>("");
  const [viewMessage, setViewMessage] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [viewLoading, setViewLoading] = useState<boolean>(false);

  // collaborators
  const [collaborators, setCollaborators] = useState<any[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<ID>("");
  const [canEdit, setCanEdit] = useState<boolean>(false);

  // timeslot create
  const [newSlotName, setNewSlotName] = useState<string>("");
  const [newSlotStart, setNewSlotStart] = useState<string>("09:00");
  const [newSlotEnd, setNewSlotEnd] = useState<string>("09:45");
  const [newSlotOrder, setNewSlotOrder] = useState<number>(1);
  const [newSlotIsBreak, setNewSlotIsBreak] = useState<boolean>(false);

  /* ---------------------------------------
     HELPERS
  ----------------------------------------- */
  const safeError = (err: unknown): string => {
    if (axios.isAxiosError(err)) {
      const detail = (err.response?.data as any)?.detail;
      if (typeof detail === "string") return detail;
      if (detail) return JSON.stringify(detail);
      if (err.response?.data) return JSON.stringify(err.response.data);
      return err.message;
    }
    if (err instanceof Error) return err.message;
    return String(err);
  };

  const normalize = <T extends { id?: ID; _id?: any }>(arr: any[] = []): T[] =>
    (arr || []).map((it) => ({ ...it, id: it.id ?? (it._id ? String(it._id) : undefined) })) as T[];

  // Helper: get program name by id
  const getProgramName = (pId?: string | null) => {
    if (!pId) return "";
    const p = programs.find((x) => String(x.id) === String(pId) || String(x._id) === String(pId));
    return p ? p.name : String(pId);
  };

  // Helper: display grade label as "Program • Grade" per user choice (option 2)
  const getGradeLabel = (grade: Grade) => {
    const progName = getProgramName(grade.program_id);
    if (progName) return `${progName} • ${grade.name}`;
    return grade.name;
  };

  /* ---------------------------------------
     LOAD MASTER STRUCTURE
  ----------------------------------------- */
  useEffect(() => {
    if (!token) return;

    (async () => {
      try {
        setLoading(true);

        const structResp = await axios.get(`${API}/api/institute/structure`, authHeader).catch(() => null);
        if (structResp?.data) {
          const d = structResp.data;
          if (d.programs) setPrograms(normalize(d.programs));
          if (d.grades) setGrades(normalize(d.grades));
          if (d.sections) setSections(normalize(d.sections));
          if (d.subjects) setSubjects(normalize(d.subjects));
          if (d.classrooms) setClassrooms(normalize(d.classrooms));
        }

        // fallback specific endpoints
        const [tsRes, subRes, tRes, cRes] = await Promise.all([
          axios.get(`${API}/api/institute/timetable/slots`, authHeader),
          axios.get(`${API}/api/institute/subjects`, authHeader),
          axios.get(`${API}/api/institute/teachers`, authHeader),
          axios.get(`${API}/api/institute/classrooms`, authHeader),
        ]);

        setTimeSlots(normalize<TimeSlot>(tsRes.data).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
        setSubjects(normalize<Subject>(subRes.data));
        setTeachers(normalize<Teacher>(tRes.data));
        setClassrooms(normalize<Classroom>(cRes.data));
      } catch (err) {
        console.error("Masters load error:", safeError(err));
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /* ---------------------------------------
     ON GRADE CHANGE: LOAD ASSIGNMENT STRUCTURE
  ----------------------------------------- */
  useEffect(() => {
    if (!token || !gradeId) {
      setAssignments([]);
      return;
    }

    (async () => {
      try {
        const gradeSections = (sections || []).filter((s) => String(s.grade_id) === String(gradeId));
        const calls = gradeSections.length
          ? gradeSections.map((sec) =>
              axios.get(`${API}/api/institute/assignments/structure`, { ...authHeader, params: { grade_id: gradeId, section_id: sec.id } })
            )
          : [axios.get(`${API}/api/institute/assignments/structure`, { ...authHeader, params: { grade_id: gradeId } })];

        const results = await Promise.allSettled(calls);

        const combinedSubjects: Record<string, Subject> = {};
        const combinedAssignments: Record<string, Assignment> = {};
        const combinedClassrooms: Record<string, Classroom> = {};

        for (const res of results) {
          if (res.status === "fulfilled") {
            const data = res.value.data || {};
            (data.subjects || []).forEach((s: any) => {
              const id = s.id ?? s._id ?? String(s._id ?? s.id);
              combinedSubjects[id] = { ...(combinedSubjects[id] || {}), ...s, id };
            });
            (data.assignments || []).forEach((a: any) => {
              const id = a.id ?? a._id ?? String(a._id ?? a.id);
              combinedAssignments[id] = { ...(combinedAssignments[id] || {}), ...a, id };
            });
            (data.classrooms || []).forEach((c: any) => {
              const id = c.id ?? c._id ?? String(c._id ?? c.id);
              combinedClassrooms[id] = { ...(combinedClassrooms[id] || {}), ...c, id };
            });
          } else {
            // ignore partial failures — front displays message on generate
            console.warn("assignments structure call failed:", res.reason);
          }
        }

        // Merge with existing master lists (don't clear all)
        setSubjects((prev) => {
          const map: Record<string, Subject> = {};
          prev.forEach((p) => (map[p.id] = p));
          Object.values(combinedSubjects).forEach((s) => (map[s.id] = s));
          return Object.values(map);
        });

        setClassrooms((prev) => {
          const map: Record<string, Classroom> = {};
          prev.forEach((c) => (map[c.id] = c));
          Object.values(combinedClassrooms).forEach((c) => (map[c.id] = c));
          return Object.values(map);
        });

        setAssignments(Object.values(combinedAssignments));
      } catch (err) {
        console.error("Assignment structure error:", safeError(err));
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeId, sections, token]);

  /* ---------------------------------------
     LOAD COLLABORATORS & TIMESLOTS
  ----------------------------------------- */
  useEffect(() => {
    if (!token) return;
    loadCollaborators();
    loadTimeslots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function loadCollaborators() {
    try {
      const { data } = await axios.get(`${API}/api/institute/timetable/collaborators`, authHeader);
      setCollaborators(normalize(data || []));
    } catch (err) {
      console.error("Collaborators load error:", safeError(err));
    }
  }

  async function loadTimeslots() {
    try {
      const { data } = await axios.get(`${API}/api/institute/timetable/slots`, authHeader);
      setTimeSlots(normalize<TimeSlot>(data || []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));
    } catch (err) {
      console.error("Timeslots load error:", safeError(err));
    }
  }

  /* ---------------------------------------
     ADD / REMOVE COLLABORATOR
  ----------------------------------------- */
  async function addCollaborator() {
    if (!token) return alert("Login required");
    if (!selectedTeacherId) return alert("Select a teacher");

    try {
      await axios.post(`${API}/api/institute/timetable/collaborators`, {
        academic_year: academicYear,
        grade_id: gradeId,
        program_id: programId || null,
        division: null,
        section_id: "", // grade-wide
        teacher_id: selectedTeacherId,
        can_edit: Boolean(canEdit),
      }, authHeader);

      await loadCollaborators();
      alert("Collaborator added");
      setSelectedTeacherId("");
      setCanEdit(false);
    } catch (err) {
      alert(safeError(err));
    }
  }

  async function removeCollaborator(id: string) {
    if (!token) return alert("Login required");
    if (!confirm("Remove collaborator?")) return;
    try {
      await axios.delete(`${API}/api/institute/timetable/collaborators/${id}`, authHeader);
      await loadCollaborators();
    } catch (err) {
      alert(safeError(err));
    }
  }

  /* ---------------------------------------
     GENERATE PREVIEW (grade-wide)
  ----------------------------------------- */
  async function generatePreview() {
    if (!token) return alert("Login required");
    if (!gradeId) return alert("Select a grade first");

    setLoading(true);
    setPreview([]);
    setMessage("");

    try {
      const gradeSections = sections.filter((s) => String(s.grade_id) === String(gradeId));
      const sectionIds = gradeSections.length ? gradeSections.map((s) => String(s.id)) : [""];

      const calls = sectionIds.map((secId) =>
        axios.post(`${API}/api/institute/timetable/generate`, {
          academic_year: academicYear,
          grade_id: gradeId,
          program_id: programId || null,
          division: null,
          section_id: secId,
          commit: false,
          attempts: 40,
        }, authHeader)
      );

      const results = await Promise.allSettled(calls);

      const merged: PreviewCell[] = [];
      const errors: string[] = [];

      for (let i = 0; i < results.length; i++) {
        const r = results[i];
        const secId = sectionIds[i] || "";
        if (r.status === "fulfilled") {
          const data = r.value.data || {};
          const arr = Array.isArray(data.entries) ? data.entries : [];
          arr.forEach((e: any, idx: number) => {
            merged.push({
              id: e.id ?? e._id ?? `preview-${secId}-${idx}`,
              day: e.day,
              slot_id: String(e.slot_id),
              subject_id: e.subject_id ? String(e.subject_id) : (e.subject?.id ? String(e.subject.id) : ""),
              teacher_id: e.teacher_id ? String(e.teacher_id) : (e.teacher?.id ? String(e.teacher.id) : ""),
              classroom_id: e.classroom_id ? String(e.classroom_id) : (e.classroom?.id ? String(e.classroom.id) : null),
              grade_id: e.grade_id ?? gradeId,
              section_id: e.section_id ?? secId,
            });
          });
        } else {
          errors.push(`Section ${secId || "(none)"}: ${safeError(r.reason)}`);
        }
      }

      if (merged.length === 0 && errors.length) {
        setMessage("Generation failed for all sections: " + errors.join("; "));
        return;
      }

      // order preview
      const slotOrder: Record<string, number> = {};
      timeSlots.forEach((ts, i) => (slotOrder[String(ts.id)] = ts.order ?? i));
      merged.sort((a, b) => {
        if (a.day !== b.day) return a.day.localeCompare(b.day);
        const oa = slotOrder[String(a.slot_id)] ?? 0;
        const ob = slotOrder[String(b.slot_id)] ?? 0;
        if (oa !== ob) return oa - ob;
        return (a.section_id ?? "").localeCompare(b.section_id ?? "");
      });

      setPreview(merged);
      setMessage((errors.length ? `Generated with errors: ${errors.join("; ")}. ` : "") + `Preview entries: ${merged.length}.`);
    } catch (err) {
      alert(safeError(err));
    } finally {
      setLoading(false);
    }
  }

  /* ---------------------------------------
     COMMIT (grade-wide)
  ----------------------------------------- */
  async function commitTimetable() {
    if (!preview.length) return alert("Generate preview first");

    setLoading(true);
    try {
      const gradeSections = sections.filter((s) => String(s.grade_id) === String(gradeId));
      const sectionIds = gradeSections.length ? gradeSections.map((s) => String(s.id)) : [""];

      const errors: string[] = [];
      let committedTotal = 0;

      for (const secId of sectionIds) {
        try {
          const { data } = await axios.post(`${API}/api/institute/timetable/generate`, {
            academic_year: academicYear,
            grade_id: gradeId,
            program_id: programId || null,
            division: null,
            section_id: secId,
            commit: true,
            attempts: 40,
          }, authHeader);
          committedTotal += Number(data?.committed || 0);
        } catch (err) {
          errors.push(`Section ${secId || "(none)"}: ${safeError(err)}`);
        }
      }

      if (errors.length) {
        alert("Committed with errors: " + errors.join("; "));
      } else {
        alert(`Committed approximately ${committedTotal} entries.`);
      }

      setPreview([]);
      await loadEntriesForGrade(gradeId);
    } finally {
      setLoading(false);
    }
  }

  /* ---------------------------------------
     TIMESLOT CRUD
  ----------------------------------------- */
  async function createTimeSlot(e?: FormEvent) {
    if (e) e.preventDefault();
    if (!newSlotName) return alert("Enter a name for the timeslot.");

    try {
      await axios.post(`${API}/api/institute/timetable/slots`, {
        name: newSlotName,
        start_time: newSlotStart,
        end_time: newSlotEnd,
        order: newSlotOrder,
        is_break: newSlotIsBreak,
      }, authHeader);

      setNewSlotName("");
      setNewSlotOrder((o) => o + 1);
      await loadTimeslots();
    } catch (err) {
      alert(safeError(err));
    }
  }

  async function deleteTimeSlot(slotId: string) {
    if (!confirm("Delete this timeslot?")) return;
    try {
      await axios.delete(`${API}/api/institute/timetable/slots/${slotId}`, authHeader);
      await loadTimeslots();
    } catch (err) {
      alert(safeError(err));
    }
  }

  /* ---------------------------------------
     VIEWER: load saved entries for grade
  ----------------------------------------- */
  async function loadEntriesForGrade(gId: string) {
    if (!gId) {
      setEntries([]);
      setViewMessage("Select grade to view");
      return;
    }

    setViewLoading(true);
    try {
      const { data } = await axios.get(`${API}/api/institute/timetable/entries`, {
        ...authHeader,
        params: { academic_year: academicYear, grade_id: gId },
      });
      setEntries(Array.isArray(data) ? data : []);
      setViewMessage(`Loaded ${Array.isArray(data) ? data.length : 0} entries`);
    } catch (err) {
      setEntries([]);
      setViewMessage("Failed to load entries: " + safeError(err));
    } finally {
      setViewLoading(false);
    }
  }

  useEffect(() => {
    if (activeTab === "view" && gradeId) loadEntriesForGrade(gradeId);
  }, [activeTab, gradeId]);

  /* ---------------------------------------
     RENDER HELPERS (NAMES ONLY)
     - All displays use names (subjects, teachers, classrooms, grades, sections)
  ----------------------------------------- */
  const previewMap = React.useMemo(() => {
    const map: Record<string, Record<string, PreviewCell[]>> = {};
    for (const p of preview) {
      map[p.day] = map[p.day] || {};
      map[p.day][String(p.slot_id)] = map[p.day][String(p.slot_id)] || [];
      map[p.day][String(p.slot_id)].push(p);
    }
    return map;
  }, [preview]);

  const renderPreviewGrid = () => {
    if (!preview.length) return null;
    if (!timeSlots.length) {
      return <div className="mt-6 text-red-600">No timeslots defined. Create time slots first.</div>;
    }

    const sortedSlots = [...timeSlots].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    return (
      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-3">Preview (grade-wide)</h2>
        <div className="grid grid-cols-7 border">
          <div className="p-2 border font-bold">Slot</div>
          {DAYS.map((d) => (
            <div key={d} className="p-2 border text-center font-bold">{d}</div>
          ))}

          {sortedSlots.map((ts) => (
            <React.Fragment key={String(ts.id)}>
              <div className="p-2 border font-medium">
                <div>{ts.name}</div>
                <div className="text-xs text-gray-600">{ts.start_time} – {ts.end_time}</div>
                {ts.is_break ? <div className="text-sm text-red-500">Break</div> : null}
              </div>

              {DAYS.map((day) => {
                const cells = previewMap[day]?.[String(ts.id)] ?? [];
                return (
                  <div key={`${day}-${String(ts.id)}`} className="p-2 border text-sm">
                    {cells.length === 0 && <span className="text-gray-400">—</span>}
                    {cells.map((cell) => {
                      const subjectName = subjects.find((s) => String(s.id) === String(cell.subject_id))?.name ?? (cell.subject_id ?? "-");
                      const teacherName = teachers.find((t) => String(t.id) === String(cell.teacher_id))?.name ?? (cell.teacher_id ?? "-");
                      const roomName = classrooms.find((c) => String(c.id) === String(cell.classroom_id))?.name ?? (cell.classroom_id ?? "-");

                      // Section name if available, else grade label (program • grade)
                      let secLabel = "Section";
                      if (cell.section_id) {
                        const sec = sections.find((s) => String(s.id) === String(cell.section_id) || String(s._id) === String(cell.section_id));
                        secLabel = sec ? sec.name : String(cell.section_id);
                      } else if (cell.grade_id) {
                        const grade = grades.find((g) => String(g.id) === String(cell.grade_id) || String(g._id) === String(cell.grade_id));
                        secLabel = grade ? getGradeLabel(grade) : String(cell.grade_id);
                      }

                      return (
                        <div key={`${cell.id ?? `${cell.section_id}-${cell.subject_id}-${cell.teacher_id}`}`} className="mb-2">
                          <div className="font-semibold">{secLabel}</div>
                          <div><strong>Subject:</strong> {subjectName}</div>
                          <div className="text-xs"><strong>Teacher:</strong> {teacherName} • <strong>Room:</strong> {roomName}</div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  };

  // viewer map (group entries by section)
  const sectionMap: Record<string, { section?: Section | { name: string }; byDay: Record<string, Record<string, Entry>> }> = {};
  entries.forEach((e) => {
    const secId = e.section_id ?? "unassigned";
    if (!sectionMap[secId]) sectionMap[secId] = { section: sections.find((s) => String(s.id) === secId) || { name: secId }, byDay: {} };
    const byDay = sectionMap[secId].byDay;
    if (!byDay[e.day]) byDay[e.day] = {};
    byDay[e.day][String(e.slot_id)] = e;
  });

  const renderSectionViewer = (secKey: string) => {
    const secBlock = sectionMap[secKey];
    if (!secBlock) return null;
    const sec = secBlock.section;

    // derive grade label for header
    let gradeLabel = "";
    if (gradeId) {
      const gr = grades.find((g) => String(g.id) === String(gradeId) || String(g._id) === String(gradeId));
      gradeLabel = gr ? getGradeLabel(gr) : gradeId;
    }

    return (
      <div key={secKey} className="mb-6 border rounded p-4">
        <div className="font-semibold text-lg mb-2">Section: {sec.name}</div>
        <div className="text-sm text-gray-600 mb-3">Grade: {gradeLabel} {programId ? `• Program: ${getProgramName(programId)}` : ""}</div>

        <div className="overflow-auto border rounded">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border">Day</th>
                <th className="p-2 border">Slot</th>
                <th className="p-2 border">Time</th>
                <th className="p-2 border">Subject</th>
                <th className="p-2 border">Teacher</th>
                <th className="p-2 border">Room</th>
              </tr>
            </thead>
            <tbody>
              {DAYS.flatMap((day) =>
                (timeSlots.length ? timeSlots : [{ id: "unknown", name: "Slot", start_time: "", end_time: "", order: 0 }]).map((slot) => {
                  const e = secBlock.byDay[day]?.[String(slot.id)];
                  const subjectName = e?.subject_id ? subjects.find((s) => String(s.id) === String(e.subject_id))?.name ?? e.subject_id : "—";
                  const teacherName = e?.teacher_id ? teachers.find((t) => String(t.id) === String(e.teacher_id))?.name ?? e.teacher_id : "—";
                  const roomName = e?.classroom_id ? classrooms.find((c) => String(c.id) === String(e.classroom_id))?.name ?? e.classroom_id : "—";
                  return (
                    <tr key={`${secKey}-${day}-${String(slot.id)}`}>
                      <td className="p-2 border align-top">{day}</td>
                      <td className="p-2 border align-top">{slot.name}</td>
                      <td className="p-2 border align-top">{slot.start_time ? `${slot.start_time} - ${slot.end_time}` : "—"}</td>
                      <td className="p-2 border align-top">{e ? subjectName : "—"}</td>
                      <td className="p-2 border align-top">{e ? teacherName : "—"}</td>
                      <td className="p-2 border align-top">{e ? roomName : "—"}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  /* ---------------------------------------
     MAIN RENDER
  ----------------------------------------- */
  return (
    <div className="flex min-h-screen">
      <InstituteSidebar />

      <div className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-semibold">Timetable — Generator & Viewer</h1>
            <p className="text-sm text-gray-600 mt-1">Generate and view grade-wise timetables (all sections). Use tabs to switch between actions.</p>
          </div>

          <div className="flex gap-3 items-center">
            <a href={SPEC_FILE_1} target="_blank" rel="noreferrer" className="text-xs underline">Spec A</a>
            <a href={SPEC_FILE_2} target="_blank" rel="noreferrer" className="text-xs underline">Spec B</a>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex border-b">
            <button onClick={() => setActiveTab("generate")} className={`px-4 py-2 -mb-px ${activeTab === "generate" ? "border-b-2 border-indigo-600 font-semibold" : "text-gray-600"}`}>Generate</button>
            <button onClick={() => setActiveTab("view")} className={`px-4 py-2 -mb-px ${activeTab === "view" ? "border-b-2 border-indigo-600 font-semibold" : "text-gray-600"}`}>View</button>
          </div>
        </div>

        {/* Generate Tab */}
        {activeTab === "generate" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="border p-2 rounded" placeholder="Academic Year" />
              <select className="border p-2 rounded" value={programId} onChange={(e) => setProgramId(e.target.value)}>
                <option value="">Select Program (Optional)</option>
                {programs.map((p) => <option key={p.id ?? p._id} value={p.id ?? p._id}>{p.name}</option>)}
              </select>
              <select className="border p-2 rounded" value={gradeId} onChange={(e) => setGradeId(e.target.value)}>
                <option value="">Select Grade</option>
                {grades.map((g) => <option key={g.id ?? g._id} value={g.id ?? g._id}>{getGradeLabel(g)}</option>)}
              </select>
            </div>

            {/* Timeslot management */}
            <div className="mt-6 border p-4 rounded">
              <h2 className="font-semibold mb-2">Manage Time Slots</h2>
              <form onSubmit={createTimeSlot} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-end">
                <input placeholder="Name" value={newSlotName} onChange={(e) => setNewSlotName(e.target.value)} className="border p-2 rounded" />
                <input placeholder="Start (HH:MM)" value={newSlotStart} onChange={(e) => setNewSlotStart(e.target.value)} className="border p-2 rounded" />
                <input placeholder="End (HH:MM)" value={newSlotEnd} onChange={(e) => setNewSlotEnd(e.target.value)} className="border p-2 rounded" />
                <input type="number" placeholder="Order" value={newSlotOrder} onChange={(e) => setNewSlotOrder(Number(e.target.value))} className="border p-2 rounded" />
                <div className="flex items-center gap-2">
                  <input type="checkbox" checked={newSlotIsBreak} onChange={(e) => setNewSlotIsBreak(e.target.checked)} />
                  <span>Break</span>
                </div>

                <div className="col-span-full flex gap-2">
                  <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded">{loading ? "..." : "Create Slot"}</button>
                  <button type="button" onClick={() => loadTimeslots()} className="bg-gray-200 px-3 py-2 rounded">Refresh Slots</button>
                </div>
              </form>

              <div className="mt-4">
                {timeSlots.length === 0 ? <div className="text-sm text-gray-500">No slots yet.</div> : (
                  <ul className="space-y-2">
                    {timeSlots.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((s) => (
                      <li key={String(s.id)} className="flex justify-between items-center border p-2 rounded">
                        <div>
                          <div className="font-semibold">{s.name} {s.is_break ? "(Break)" : ""}</div>
                          <div className="text-sm text-gray-600">{s.start_time} - {s.end_time} • order: {s.order}</div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => deleteTimeSlot(String(s.id))} className="bg-red-600 text-white px-3 py-1 rounded">Delete</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Preview actions */}
            <div className="mt-6">
              <button onClick={generatePreview} className="bg-blue-600 text-white px-6 py-2 rounded mr-3">
                {loading ? <Loader2 className="animate-spin" /> : "Generate Preview (grade-wide)"}
              </button>

              {preview.length > 0 && (
                <button onClick={commitTimetable} className="bg-green-600 text-white px-6 py-2 rounded">Save Timetable (commit per-section)</button>
              )}
            </div>

            {message && <p className="mt-3 text-gray-600 text-sm">{message}</p>}

            {/* Preview grid */}
            {renderPreviewGrid()}

            {/* Collaborators */}
            <div className="mt-10">
              <h2 className="text-xl font-semibold mb-2">Collaborators</h2>

              <div className="flex gap-4 items-center mb-3">
                <select className="border p-2 rounded" value={selectedTeacherId} onChange={(e) => setSelectedTeacherId(e.target.value)}>
                  <option value="">Select Teacher</option>
                  {teachers.map((t) => <option key={t.id ?? t._id} value={t.id ?? t._id}>{t.name}</option>)}
                </select>

                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={canEdit} onChange={(e) => setCanEdit(e.target.checked)} />
                  Can Edit?
                </label>

                <button onClick={addCollaborator} className="bg-purple-600 text-white px-4 py-2 rounded">Add</button>
              </div>

              <div>
                {collaborators.length === 0 ? <div className="text-sm text-gray-500">No collaborators yet.</div> : (
                  collaborators.map((c) => (
                    <div key={c.id ?? c._id} className="flex justify-between border rounded p-2 mb-2">
                      <span>Teacher: {teachers.find((t) => String(t.id) === String(c.teacher_id))?.name ?? c.teacher_id} — Edit: {c.can_edit ? "Yes" : "No"}</span>
                      <button onClick={() => removeCollaborator(c.id ?? c._id)} className="bg-red-600 text-white px-3 py-1 rounded">Remove</button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {/* View tab */}
        {activeTab === "view" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
              <input value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} className="border p-2 rounded" placeholder="Academic Year" />
              <select value={programId} onChange={(e) => setProgramId(e.target.value)} className="border p-2 rounded">
                <option value="">All Programs (or select)</option>
                {programs.map((p) => <option key={p.id ?? p._id} value={p.id ?? p._id}>{p.name}</option>)}
              </select>
              <select value={gradeId} onChange={(e) => setGradeId(e.target.value)} className="border p-2 rounded">
                <option value="">Select Grade</option>
                {grades.map((g) => <option key={g.id ?? g._id} value={g.id ?? g._id}>{getGradeLabel(g)}</option>)}
              </select>
              <div className="flex items-center text-sm text-gray-600">{viewLoading ? "Loading…" : viewMessage || "Select grade to view timetable."}</div>
            </div>

            <div>
              {gradeId === "" ? <div className="text-sm text-gray-500">No grade selected.</div> :
                Object.keys(sectionMap).length === 0 ? <div className="text-sm text-gray-500">No timetable entries found for this grade.</div> :
                  Object.keys(sectionMap).map((secKey) => renderSectionViewer(secKey))
              }
            </div>
          </>
        )}
      </div>
    </div>
  );
}
