"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import InstituteSidebar from "../../sidebar/page";

const API = process.env.NEXT_PUBLIC_API_URL || "";

/* Normalize ids for dropdowns */
const normalize = (arr: any[]) =>
  arr.map((x) => ({
    ...x,
    id: x.id || x._id || x._id?.$oid, // always provide stable id
  }));

export default function AddStudentPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const t = localStorage.getItem("institute_token");
    if (!t) router.push("/institute/login");
    setToken(t);
  }, [router]);

  const [departments, setDepartments] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [grades, setGrades] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    dob: "",

    address: "",
    city: "",
    state: "",
    country: "",
    zip_code: "",

    parent_name: "",
    parent_email: "",
    parent_phone: "",
    relation: "",

    department_id: "",
    department_name: "",

    program_id: "",
    program_name: "",

    grade_id: "",
    grade_name: "",

    section_id: "",
    section_name: "",

    roll_number: "",
    admission_year: "",
    password: "",
  });

  const [profileFile, setProfileFile] = useState<File | null>(null);

  // ---------------- FETCH MASTER DATA ----------------
  useEffect(() => {
    if (!token) return;
    loadMaster();
  }, [token]);

  async function loadMaster() {
    const h = { headers: { Authorization: `Bearer ${token}` } };

    const [deptRes, progRes, gradeRes, secRes] = await Promise.all([
      axios.get(`${API}/api/institute/departments`, h),
      axios.get(`${API}/api/institute/programs`, h),
      axios.get(`${API}/api/institute/grades`, h),
      axios.get(`${API}/api/institute/sections`, h),
    ]);

    setDepartments(normalize(deptRes.data));
    setPrograms(normalize(progRes.data));
    setGrades(normalize(gradeRes.data));
    setSections(normalize(secRes.data));
  }

  // filter sections by grade selection
  const filteredSections = form.grade_id
    ? sections.filter((s) => String(s.grade_id) === String(form.grade_id))
    : [];

  // admission years
  const admissionYears = Array.from({ length: 20 }, (_, i) => 2025 - i);

  // ---------------- UPDATE FIELD ----------------
  const updateField = (key: string, value: any) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // ---------------- PREP PAYLOAD ----------------
  const preparePayload = () => {
    const clean: any = {};

    for (const [k, v] of Object.entries(form)) {
      clean[k] = v === "" ? null : v;
    }

    if (clean.admission_year) clean.admission_year = Number(clean.admission_year);

    return clean;
  };

  // ---------------- SUBMIT ----------------
  const handleSubmit = async () => {
    if (!token) return;

    try {
      const payload = preparePayload();

      const res = await axios.post(
        `${API}/api/institute/students`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const studentId = res.data.student._id;

      if (profileFile) {
        const fd = new FormData();
        fd.append("file", profileFile);

        await axios.post(
          `${API}/api/student/admin-upload-profile-image?student_id=${studentId}`,
          fd,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
      }

      alert("Student created successfully");
      router.push("/institute/students");
    } catch (err) {
      console.error(err);
      alert("Failed to create student");
    }
  };

  // ----------------------------------------------------------
  // UI
  // ----------------------------------------------------------
  return (
    <div className="flex min-h-screen bg-gray-100">
      <InstituteSidebar />

      <div className="flex-1 p-10">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">
          Add New Student
        </h1>

        <div className="bg-white p-8 rounded-2xl shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* BASIC */}
            <h2 className="col-span-2 text-xl font-semibold text-indigo-600 border-b pb-2">
              Basic Details
            </h2>

            <input className="input" placeholder="Full Name"
              value={form.name} onChange={(e) => updateField("name", e.target.value)} />

            <input className="input" placeholder="Email"
              value={form.email} onChange={(e) => updateField("email", e.target.value)} />

            <input className="input" placeholder="Phone Number"
              value={form.phone} onChange={(e) => updateField("phone", e.target.value)} />

            <select className="input"
              value={form.gender} onChange={(e) => updateField("gender", e.target.value)}>
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>

            <input className="input" type="date"
              value={form.dob} onChange={(e) => updateField("dob", e.target.value)} />

            {/* ADDRESS */}
            <h2 className="col-span-2 text-xl font-semibold text-indigo-600 border-b pb-2">
              Address
            </h2>

            <input className="input" placeholder="Address"
              value={form.address} onChange={(e) => updateField("address", e.target.value)} />

            <input className="input" placeholder="City"
              value={form.city} onChange={(e) => updateField("city", e.target.value)} />

            <input className="input" placeholder="State"
              value={form.state} onChange={(e) => updateField("state", e.target.value)} />

            <input className="input" placeholder="Country"
              value={form.country} onChange={(e) => updateField("country", e.target.value)} />

            <input className="input" placeholder="Zip Code"
              value={form.zip_code} onChange={(e) => updateField("zip_code", e.target.value)} />

            {/* PARENTS */}
            <h2 className="col-span-2 text-xl font-semibold text-indigo-600 border-b pb-2">
              Parent Details
            </h2>

            <input className="input" placeholder="Parent Name"
              value={form.parent_name} onChange={(e) => updateField("parent_name", e.target.value)} />

            <input className="input" placeholder="Parent Email"
              value={form.parent_email} onChange={(e) => updateField("parent_email", e.target.value)} />

            <input className="input" placeholder="Parent Phone"
              value={form.parent_phone} onChange={(e) => updateField("parent_phone", e.target.value)} />

            <input className="input" placeholder="Relation"
              value={form.relation} onChange={(e) => updateField("relation", e.target.value)} />

            {/* ACADEMICS */}
            <h2 className="col-span-2 text-xl font-semibold text-indigo-600 border-b pb-2">
              Academic Details
            </h2>

            {/* DEPARTMENT */}
            <select className="input"
              value={form.department_id}
              onChange={(e) => {
                const id = e.target.value;
                const obj = departments.find((d) => d.id === id);
                updateField("department_id", id);
                updateField("department_name", obj?.name || null);
              }}
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>

            {/* PROGRAM */}
            <select className="input"
              value={form.program_id}
              onChange={(e) => {
                const id = e.target.value;
                const obj = programs.find((p) => p.id === id);
                updateField("program_id", id);
                updateField("program_name", obj?.name || null);
              }}
            >
              <option value="">Select Program</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            {/* GRADE */}
            <select className="input"
              value={form.grade_id}
              onChange={(e) => {
                const id = e.target.value;
                const obj = grades.find((g) => g.id === id);
                updateField("grade_id", id);
                updateField("grade_name", obj?.name || null);
              }}
            >
              <option value="">Select Grade</option>
              {grades.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>

            {/* SECTION */}
            <select className="input"
              value={form.section_id}
              onChange={(e) => {
                const id = e.target.value;
                const obj = sections.find((s) => s.id === id);
                updateField("section_id", id);
                updateField("section_name", obj?.name || null);
              }}
            >
              <option value="">Select Section</option>
              {(filteredSections.length ? filteredSections : sections).map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>

            <input className="input" placeholder="Roll Number"
              value={form.roll_number} onChange={(e) => updateField("roll_number", e.target.value)} />

            {/* ADMISSION YEAR */}
            <select className="input"
              value={form.admission_year}
              onChange={(e) => updateField("admission_year", e.target.value)}
            >
              <option value="">Select Admission Year</option>
              {admissionYears.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>

            {/* PASSWORD */}
            <h2 className="col-span-2 text-xl font-semibold text-indigo-600 border-b pb-2">
              Set Password
            </h2>

            <input className="input" placeholder="Password"
              value={form.password} onChange={(e) => updateField("password", e.target.value)} />

            {/* IMAGE */}
            <div className="col-span-2 mt-4">
              <label className="font-medium text-gray-700">Profile Image</label>
              <input
                type="file"
                className="mt-2"
                onChange={(e) => setProfileFile(e.target.files?.[0] ?? null)}
              />
            </div>

          </div>

          <button
            onClick={handleSubmit}
            className="mt-8 w-full md:w-auto px-8 py-3 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700"
          >
            Create Student
          </button>
        </div>
      </div>
    </div>
  );
}

/* Tailwind utilities */
<style jsx>{`
  .input {
    @apply border p-2 rounded-lg w-full focus:ring-2 focus:ring-indigo-500 outline-none;
  }
`}</style>
