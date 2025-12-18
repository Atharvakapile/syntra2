"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import InstituteSidebar from "../sidebar/page";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2, Edit2, XCircle } from "lucide-react";

/**
 * MastersPageMerged — Modern Admin UI (Option B)
 *
 * - Full CRUD: Departments, Programs, Grades, Sections, Classrooms, Subjects, Assignments
 * - Subjects: multi-select Programs & Grades (arrays)
 * - Clean responsive layout, cards, lists, forms
 * - Uses institute_token from localStorage
 *
 * Notes:
 * - API base is /api/institute/... (matches the backend routes you shared)
 * - Spec files referenced by local paths (your environment will transform to URLs)
 */

/* Local spec files (your environment will transform these paths to URLs) */
const SPEC_FILE_1 = "/mnt/data/Ims Development Plan - Structured Flow.pdf";
const SPEC_FILE_2 = "/mnt/data/Untitled document (5).pdf";

type Item = any;

const TABS = [
  { id: "departments", label: "Departments" },
  { id: "programs", label: "Programs" },
  { id: "grades", label: "Grades" },
  { id: "sections", label: "Sections" },
  { id: "classrooms", label: "Classrooms" },
  { id: "subjects", label: "Subjects" },
  { id: "assignments", label: "Teacher Assignments" },
];

function useAuthToken(router: any) {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    const t = typeof window !== "undefined" ? localStorage.getItem("institute_token") : null;
    if (!t) {
      // redirect to login if no token
      router.push("/institute/login");
      return;
    }
    setToken(t);
  }, [router]);
  return token;
}

export default function MastersPageMerged() {
  const router = useRouter();
  const token = useAuthToken(router);
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const [activeTab, setActiveTab] = useState<string>("departments");
  const [loading, setLoading] = useState<boolean>(false);

  // master lists
  const [departments, setDepartments] = useState<Item[]>([]);
  const [programs, setPrograms] = useState<Item[]>([]);
  const [grades, setGrades] = useState<Item[]>([]);
  const [sections, setSections] = useState<Item[]>([]);
  const [classrooms, setClassrooms] = useState<Item[]>([]);
  const [subjects, setSubjects] = useState<Item[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);

  // editing state
  const [editing, setEditing] = useState<{ tab: string; item: Item | null } | null>(null);

  // forms
  const [deptForm, setDeptForm] = useState({ name: "", code: "", about: "" });
  const [programForm, setProgramForm] = useState({ name: "", department_id: "", duration_years: "" });
  const [gradeForm, setGradeForm] = useState({ name: "", program_id: "", level_code: "" });
  const [sectionForm, setSectionForm] = useState({ grade_id: "", name: "", capacity: "" });
  const [classroomForm, setClassroomForm] = useState({ name: "", capacity: "", location: "" });

  // Subject form uses arrays for multi-select
  const [subjectForm, setSubjectForm] = useState({
    name: "",
    code: "",
    program_ids: [] as string[],
    grade_ids: [] as string[],
  });

  const [assignmentForm, setAssignmentForm] = useState({
    teacher_id: "",
    subject_id: "",
    grade_id: "",
    section_id: "",
    classroom_id: "",
    is_primary_for_subject: false,
  });

  // lightweight id normalization helper (ensures consistent id field)
  const normalize = (arr: any[]) => (arr || []).map((it) => ({ ...it, id: it.id ?? (it._id ? String(it._id) : "") }));

  // initial load
  useEffect(() => {
    if (!token) return;
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function loadAll() {
    setLoading(true);
    try {
      const [
        dRes,
        pRes,
        gRes,
        sRes,
        cRes,
        subRes,
        tRes,
        aRes,
      ] = await Promise.all([
        axios.get("/api/institute/departments", { headers }),
        axios.get("/api/institute/programs", { headers }),
        axios.get("/api/institute/grades", { headers }),
        axios.get("/api/institute/sections", { headers }),
        axios.get("/api/institute/classrooms", { headers }),
        axios.get("/api/institute/subjects", { headers }),
        axios.get("/api/institute/teachers", { headers }),
        axios.get("/api/institute/assignments", { headers }),
      ]);

      setDepartments(Array.isArray(dRes.data) ? normalize(dRes.data) : []);
      setPrograms(Array.isArray(pRes.data) ? normalize(pRes.data) : []);
      setGrades(Array.isArray(gRes.data) ? normalize(gRes.data) : []);
      setSections(Array.isArray(sRes.data) ? normalize(sRes.data) : []);
      setClassrooms(Array.isArray(cRes.data) ? normalize(cRes.data) : []);
      setSubjects(Array.isArray(subRes.data) ? normalize(subRes.data) : []);
      setTeachers(Array.isArray(tRes.data) ? normalize(tRes.data) : []);
      setAssignments(Array.isArray(aRes.data) ? normalize(aRes.data) : []);
    } catch (err) {
      console.error("Load error", err);
      alert("Failed to load masters/assignments — check console");
    } finally {
      setLoading(false);
    }
  }

  // generic CRUD helpers
  const createEntity = async (path: string, payload: object) => {
    try {
      await axios.post(`/api/institute/${path}`, payload, { headers });
      await loadAll();
      resetForms();
    } catch (err: any) {
      console.error("Create error", err);
      alert(err?.response?.data?.detail || "Create failed");
    }
  };

  const updateEntity = async (path: string, id: string, payload: object) => {
    try {
      await axios.put(`/api/institute/${path}/${id}`, payload, { headers });
      await loadAll();
      setEditing(null);
    } catch (err: any) {
      console.error("Update error", err);
      alert(err?.response?.data?.detail || "Update failed");
    }
  };

  const deleteEntity = async (path: string, id: string) => {
    if (!confirm("Delete this item?")) return;
    try {
      await axios.delete(`/api/institute/${path}/${id}`, { headers });
      await loadAll();
    } catch (err: any) {
      console.error("Delete error", err);
      alert(err?.response?.data?.detail || "Delete failed");
    }
  };

  function resetForms() {
    setDeptForm({ name: "", code: "", about: "" });
    setProgramForm({ name: "", department_id: "", duration_years: "" });
    setGradeForm({ name: "", program_id: "", level_code: "" });
    setSectionForm({ grade_id: "", name: "", capacity: "" });
    setClassroomForm({ name: "", capacity: "", location: "" });
    setSubjectForm({ name: "", code: "", program_ids: [], grade_ids: [] });
    setAssignmentForm({
      teacher_id: "",
      subject_id: "",
      grade_id: "",
      section_id: "",
      classroom_id: "",
      is_primary_for_subject: false,
    });
    setEditing(null);
  }

  // Submit handlers for each master
  const submitDepartment = async () => {
    const payload = { name: deptForm.name.trim(), code: deptForm.code || undefined, about: deptForm.about || undefined };
    if (editing && editing.tab === "departments" && editing.item) {
      await updateEntity("departments", editing.item._id ?? editing.item.id, payload);
    } else {
      await createEntity("departments", payload);
    }
  };

  const submitProgram = async () => {
    const payload = {
      name: programForm.name.trim(),
      department_id: programForm.department_id || undefined,
      duration_years: programForm.duration_years ? Number(programForm.duration_years) : undefined,
    };
    if (editing && editing.tab === "programs" && editing.item) {
      await updateEntity("programs", editing.item._id ?? editing.item.id, payload);
    } else {
      await createEntity("programs", payload);
    }
  };

  const submitGrade = async () => {
    const payload = {
      name: gradeForm.name.trim(),
      program_id: gradeForm.program_id || undefined,
      level_code: gradeForm.level_code || undefined,
    };
    if (editing && editing.tab === "grades" && editing.item) {
      await updateEntity("grades", editing.item._id ?? editing.item.id, payload);
    } else {
      await createEntity("grades", payload);
    }
  };

  const submitSection = async () => {
    const payload = {
      grade_id: sectionForm.grade_id,
      name: sectionForm.name.trim(),
      capacity: sectionForm.capacity ? Number(sectionForm.capacity) : undefined,
    };
    if (editing && editing.tab === "sections" && editing.item) {
      await updateEntity("sections", editing.item._id ?? editing.item.id, payload);
    } else {
      await createEntity("sections", payload);
    }
  };

  const submitClassroom = async () => {
    const payload = {
      name: classroomForm.name.trim(),
      capacity: classroomForm.capacity ? Number(classroomForm.capacity) : undefined,
      location: classroomForm.location || undefined,
    };
    if (editing && editing.tab === "classrooms" && editing.item) {
      await updateEntity("classrooms", editing.item._id ?? editing.item.id, payload);
    } else {
      await createEntity("classrooms", payload);
    }
  };

  const submitSubject = async () => {
    if (!subjectForm.name.trim()) return alert("Subject name required.");
    if (!subjectForm.grade_ids || subjectForm.grade_ids.length === 0) return alert("Select at least one grade.");

    const payload = {
      name: subjectForm.name.trim(),
      code: subjectForm.code || undefined,
      program_ids: subjectForm.program_ids && subjectForm.program_ids.length ? subjectForm.program_ids : undefined,
      grade_ids: subjectForm.grade_ids,
    };

    if (editing && editing.tab === "subjects" && editing.item) {
      await updateEntity("subjects", editing.item._id ?? editing.item.id, payload);
    } else {
      await createEntity("subjects", payload);
    }
  };

  const submitAssignment = async () => {
    if (!assignmentForm.teacher_id || !assignmentForm.subject_id) return alert("Teacher and Subject are required.");
    try {
      await axios.post("/api/institute/assignments", assignmentForm, { headers });
      await loadAll();
      setAssignmentForm({
        teacher_id: "",
        subject_id: "",
        grade_id: "",
        section_id: "",
        classroom_id: "",
        is_primary_for_subject: false,
      });
    } catch (err: any) {
      console.error("Create assignment error", err);
      alert(err?.response?.data?.detail || "Failed to create assignment");
    }
  };

  // start editing — prefill form
  function startEdit(tab: string, item: any) {
    setEditing({ tab, item });

    switch (tab) {
      case "departments":
        setDeptForm({ name: item.name || "", code: item.code || "", about: item.about || "" });
        break;
      case "programs":
        setProgramForm({ name: item.name || "", department_id: item.department_id || "", duration_years: item.duration_years?.toString() || "" });
        break;
      case "grades":
        setGradeForm({ name: item.name || "", program_id: item.program_id || "", level_code: item.level_code || "" });
        break;
      case "sections":
        setSectionForm({ grade_id: item.grade_id || "", name: item.name || "", capacity: item.capacity?.toString() || "" });
        break;
      case "classrooms":
        setClassroomForm({ name: item.name || "", capacity: item.capacity?.toString() || "", location: item.location || "" });
        break;
      case "subjects":
        setSubjectForm({
          name: item.name || "",
          code: item.code || "",
          program_ids: Array.isArray(item.program_ids) ? item.program_ids : [],
          grade_ids: Array.isArray(item.grade_ids) ? item.grade_ids : [],
        });
        break;
      default:
        break;
    }

    setActiveTab(tab);
  }

  // render lists for each tab (compact, with edit/delete)
  const renderList = (tab: string) => {
    let items: Item[] = [];
    switch (tab) {
      case "departments": items = departments; break;
      case "programs": items = programs; break;
      case "grades": items = grades; break;
      case "sections": items = sections; break;
      case "classrooms": items = classrooms; break;
      case "subjects": items = subjects; break;
      case "assignments": items = assignments; break;
      default: items = []; break;
    }

    if (!items || items.length === 0) {
      return <div className="p-4 text-gray-500">No items yet.</div>;
    }

    return (
      <div className="space-y-2">
        {items.map((it: any) => {
          const title = it.name ?? it.title ?? (it.subject ? it.subject.name : "");
          const subtitle =
            tab === "subjects"
              ? `Grades: ${((it.grade_ids || []).map((g: string) => (grades.find((gg) => gg.id === g)?.name ?? g))).join(", ")}` 
              : (it.code || it.location || it.department_id || "");
          return (
            <div key={it.id ?? it._id} className="flex items-center justify-between p-3 border rounded bg-white shadow-sm">
              <div>
                <div className="font-medium">{title}</div>
                <div className="text-sm text-gray-500">{subtitle}</div>
              </div>
              <div className="flex gap-2">
                <button title="Edit" onClick={() => startEdit(tab, it)} className="flex items-center gap-2 px-3 py-1 bg-yellow-400 text-black rounded">
                  <Edit2 size={14} /> Edit
                </button>
                <button title="Delete" onClick={() => deleteEntity(tab, it.id ?? it._id)} className="flex items-center gap-2 px-3 py-1 bg-red-600 text-white rounded">
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  // UI forms per tab
  const renderForm = (tab: string) => {
    switch (tab) {
      case "departments":
        return (
          <>
            <div className="grid md:grid-cols-3 gap-3">
              <input className="p-2 border rounded" placeholder="Name" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} />
              <input className="p-2 border rounded" placeholder="Code" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} />
              <input className="p-2 border rounded" placeholder="About" value={deptForm.about} onChange={(e) => setDeptForm({ ...deptForm, about: e.target.value })} />
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={submitDepartment} className="px-4 py-2 bg-indigo-600 text-white rounded">{editing?.tab === "departments" ? "Save" : "Create"}</button>
              {editing?.tab === "departments" && <button onClick={resetForms} className="px-4 py-2 bg-gray-500 text-white rounded">Cancel</button>}
            </div>
          </>
        );

      case "programs":
        return (
          <>
            <div className="grid md:grid-cols-3 gap-3">
              <input className="p-2 border rounded" placeholder="Name" value={programForm.name} onChange={(e) => setProgramForm({ ...programForm, name: e.target.value })} />
              <select className="p-2 border rounded" value={programForm.department_id} onChange={(e) => setProgramForm({ ...programForm, department_id: e.target.value })}>
                <option value="">No department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <input className="p-2 border rounded" placeholder="Duration (years)" value={programForm.duration_years} onChange={(e) => setProgramForm({ ...programForm, duration_years: e.target.value })} />
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={submitProgram} className="px-4 py-2 bg-indigo-600 text-white rounded">{editing?.tab === "programs" ? "Save" : "Create"}</button>
              {editing?.tab === "programs" && <button onClick={resetForms} className="px-4 py-2 bg-gray-500 text-white rounded">Cancel</button>}
            </div>
          </>
        );

      case "grades":
        return (
          <>
            <div className="grid md:grid-cols-3 gap-3">
              <input className="p-2 border rounded" placeholder="Name" value={gradeForm.name} onChange={(e) => setGradeForm({ ...gradeForm, name: e.target.value })} />
              <select className="p-2 border rounded" value={gradeForm.program_id} onChange={(e) => setGradeForm({ ...gradeForm, program_id: e.target.value })}>
                <option value="">No program</option>
                {programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <input className="p-2 border rounded" placeholder="Level Code" value={gradeForm.level_code} onChange={(e) => setGradeForm({ ...gradeForm, level_code: e.target.value })} />
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={submitGrade} className="px-4 py-2 bg-indigo-600 text-white rounded">{editing?.tab === "grades" ? "Save" : "Create"}</button>
              {editing?.tab === "grades" && <button onClick={resetForms} className="px-4 py-2 bg-gray-500 text-white rounded">Cancel</button>}
            </div>
          </>
        );

      case "sections":
        return (
          <>
            <div className="grid md:grid-cols-3 gap-3">
              <select className="p-2 border rounded" value={sectionForm.grade_id} onChange={(e) => setSectionForm({ ...sectionForm, grade_id: e.target.value })}>
                <option value="">Select Grade</option>
                {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
              <input className="p-2 border rounded" placeholder="Section name" value={sectionForm.name} onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })} />
              <input className="p-2 border rounded" placeholder="Capacity" value={sectionForm.capacity} onChange={(e) => setSectionForm({ ...sectionForm, capacity: e.target.value })} />
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={submitSection} className="px-4 py-2 bg-indigo-600 text-white rounded">{editing?.tab === "sections" ? "Save" : "Create"}</button>
              {editing?.tab === "sections" && <button onClick={resetForms} className="px-4 py-2 bg-gray-500 text-white rounded">Cancel</button>}
            </div>
          </>
        );

      case "classrooms":
        return (
          <>
            <div className="grid md:grid-cols-3 gap-3">
              <input className="p-2 border rounded" placeholder="Name" value={classroomForm.name} onChange={(e) => setClassroomForm({ ...classroomForm, name: e.target.value })} />
              <input className="p-2 border rounded" placeholder="Capacity" value={classroomForm.capacity} onChange={(e) => setClassroomForm({ ...classroomForm, capacity: e.target.value })} />
              <input className="p-2 border rounded" placeholder="Location" value={classroomForm.location} onChange={(e) => setClassroomForm({ ...classroomForm, location: e.target.value })} />
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={submitClassroom} className="px-4 py-2 bg-indigo-600 text-white rounded">{editing?.tab === "classrooms" ? "Save" : "Create"}</button>
              {editing?.tab === "classrooms" && <button onClick={resetForms} className="px-4 py-2 bg-gray-500 text-white rounded">Cancel</button>}
            </div>
          </>
        );

      case "subjects":
        return (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Subject Name</label>
                <input className="p-2 border rounded w-full" placeholder="e.g. Mathematics" value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Code (optional)</label>
                <input className="p-2 border rounded w-full" placeholder="e.g. MATH" value={subjectForm.code} onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })} />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Programs (optional)</label>
                <select multiple className="p-2 border rounded w-full h-32" value={subjectForm.program_ids} onChange={(e) => {
                  const values = Array.from(e.target.selectedOptions, (o) => o.value);
                  setSubjectForm({ ...subjectForm, program_ids: values });
                }}>
                  {programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <div className="text-xs text-gray-500 mt-1">Optional. Hold Ctrl/Cmd to multi-select.</div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Grades *</label>
                <select multiple className="p-2 border rounded w-full h-32" value={subjectForm.grade_ids} onChange={(e) => {
                  const values = Array.from(e.target.selectedOptions, (o) => o.value);
                  setSubjectForm({ ...subjectForm, grade_ids: values });
                }}>
                  {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
                <div className="text-xs text-red-600 mt-1">At least one grade is required.</div>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button onClick={submitSubject} className="px-4 py-2 bg-indigo-600 text-white rounded">{editing?.tab === "subjects" ? "Save" : "Create"}</button>
              {editing?.tab === "subjects" && <button onClick={resetForms} className="px-4 py-2 bg-gray-500 text-white rounded">Cancel</button>}
            </div>
          </>
        );

      case "assignments":
        return (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Teacher</label>
                <select className="p-2 border rounded w-full" value={assignmentForm.teacher_id} onChange={(e) => setAssignmentForm({ ...assignmentForm, teacher_id: e.target.value })}>
                  <option value="">Select teacher</option>
                  {teachers.map((t) => <option key={t.id} value={t.id}>{t.name ?? t.email ?? t.id}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Subject</label>
                <select className="p-2 border rounded w-full" value={assignmentForm.subject_id} onChange={(e) => setAssignmentForm({ ...assignmentForm, subject_id: e.target.value })}>
                  <option value="">Select subject</option>
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Grade (optional)</label>
                <select className="p-2 border rounded w-full" value={assignmentForm.grade_id} onChange={(e) => setAssignmentForm({ ...assignmentForm, grade_id: e.target.value })}>
                  <option value="">All grades</option>
                  {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Section (optional)</label>
                <select className="p-2 border rounded w-full" value={assignmentForm.section_id} onChange={(e) => setAssignmentForm({ ...assignmentForm, section_id: e.target.value })}>
                  <option value="">All sections</option>
                  {sections.map((s) => <option key={s.id} value={s.id}>{s.name} — grade: {grades.find((gg) => gg.id === s.grade_id)?.name ?? s.grade_id}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Classroom (optional)</label>
                <select className="p-2 border rounded w-full" value={assignmentForm.classroom_id} onChange={(e) => setAssignmentForm({ ...assignmentForm, classroom_id: e.target.value })}>
                  <option value="">Any</option>
                  {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={assignmentForm.is_primary_for_subject} onChange={(e) => setAssignmentForm({ ...assignmentForm, is_primary_for_subject: e.target.checked })} />
                  <span>Primary for subject</span>
                </label>
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button onClick={submitAssignment} className="px-4 py-2 bg-indigo-600 text-white rounded">Create Assignment</button>
              <button onClick={() => { setAssignmentForm({ teacher_id: "", subject_id: "", grade_id: "", section_id: "", classroom_id: "", is_primary_for_subject: false }); }} className="px-4 py-2 bg-gray-200 rounded">Reset</button>
            </div>

            <div className="mt-6 space-y-2">
              <h4 className="font-semibold">Existing Assignments</h4>
              {assignments.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 border rounded bg-white">
                  <div>
                    <div className="font-medium">{a.subject?.name ?? a.subject_id} — {a.teacher?.name ?? a.teacher_id}</div>
                    <div className="text-sm text-gray-500">{a.grade?.name ?? a.grade_id ?? "All grades"} / {a.section?.name ?? a.section_id ?? "All sections"} / {a.classroom?.name ?? a.classroom_id ?? "Any"}</div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => deleteEntity("assignments", a.id ?? a._id)} className="px-3 py-1 bg-red-600 text-white rounded flex items-center gap-2"><Trash2 size={14} /> Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        );

      default:
        return <div className="p-4 text-gray-600">Select a tab to manage masters or assignments.</div>;
    }
  };

  // main render
  return (
    <div className="flex min-h-screen bg-gray-50">
      <InstituteSidebar />

      <div className="flex-1 p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-3xl font-semibold">Institute Masters & Assignments</h1>
            <p className="text-sm text-gray-600 mt-1">Manage departments, programs, grades, sections, classrooms, subjects and teacher assignments.</p>
          </div>

          <div className="flex items-center gap-3">
            <a href={SPEC_FILE_1} target="_blank" rel="noreferrer" className="text-xs underline">Spec A</a>
            <a href={SPEC_FILE_2} target="_blank" rel="noreferrer" className="text-xs underline">Spec B</a>
          </div>
        </div>

        <div className="bg-white rounded shadow p-4">
          <div className="hidden md:flex items-center justify-between mb-4">
            <div className="flex gap-2">
              {TABS.map((t) => (
                <button key={t.id} onClick={() => setActiveTab(t.id)} className={`px-4 py-2 rounded ${activeTab === t.id ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-800"}`}>
                  {t.label}
                </button>
              ))}
            </div>

            <div className="text-sm text-gray-600">{loading ? <span className="inline-flex items-center gap-2"><Loader2 className="animate-spin" size={16} /> Loading...</span> : "Ready"}</div>
          </div>

          {/* mobile tab opener */}
          <div className="md:hidden grid grid-cols-1 gap-3 mb-4">
            {TABS.map((t) => (
              <div key={t.id} className="p-3 border rounded bg-white">
                <div className="flex justify-between items-center">
                  <div className="font-medium">{t.label}</div>
                  <button onClick={() => setActiveTab(t.id)} className="px-3 py-1 bg-indigo-600 text-white rounded">Open</button>
                </div>
                <div className="text-sm text-gray-500 mt-2">Manage {t.label.toLowerCase()}</div>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-4 border rounded bg-gray-50">
              <h3 className="font-semibold mb-3">{TABS.find(t => t.id === activeTab)!.label} — Create / Edit</h3>
              {renderForm(activeTab)}
            </div>

            <div className="p-4 border rounded bg-gray-50">
              <h3 className="font-semibold mb-3">{TABS.find(t => t.id === activeTab)!.label} — List</h3>
              {renderList(activeTab)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
