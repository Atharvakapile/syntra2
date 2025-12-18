"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "../sidebar/page";

type GradeRow = {
  grade_id: string;
  grade_name: string;
  present: number;
  absent: number;
  late: number;
  total: number;
};

type SectionRow = {
  section_id: string;
  section_name: string;
  present: number;
  absent: number;
  late: number;
  total: number;
};

// ---------------------- API WRAPPER ----------------------
async function api<T>(url: string): Promise<T> {
  const token = localStorage.getItem("institute_token");

  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export default function AdminAttendancePage() {
  const [grades, setGrades] = useState<GradeRow[]>([]);
  const [sections, setSections] = useState<SectionRow[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<string>("");

  // Load grades
  useEffect(() => {
    api<GradeRow[]>("/api/admin/attendance/grades")
      .then(setGrades)
      .catch((e) => console.error("Grade load error:", e));
  }, []);

  // Load sections for selected grade
  function loadSections(gradeId: string) {
    setSelectedGrade(gradeId);
    api<SectionRow[]>(`/api/admin/attendance/sections?grade_id=${gradeId}`)
      .then(setSections)
      .catch((e) => {
        console.error("Section load error:", e);
        setSections([]);
      });
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <main className="flex-1 p-6 space-y-6">
        <h1 className="text-2xl font-semibold">Attendance Overview</h1>

        {/* ----------- GRADE TABLE ----------- */}
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold mb-3">Grades</h2>

          <table className="w-full border text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">Grade</th>
                <th className="p-2 border">Present</th>
                <th className="p-2 border">Absent</th>
                <th className="p-2 border">Late</th>
                <th className="p-2 border">Total</th>
                <th className="p-2 border">%</th>
                <th className="p-2 border">Action</th>
              </tr>
            </thead>

            <tbody>
              {grades.map((g) => {
                const percent = g.total
                  ? ((g.present / g.total) * 100).toFixed(1)
                  : "0";

                return (
                  <tr key={g.grade_id} className="hover:bg-gray-50">
                    <td className="p-2 border">{g.grade_name}</td>
                    <td className="p-2 border">{g.present}</td>
                    <td className="p-2 border">{g.absent}</td>
                    <td className="p-2 border">{g.late}</td>
                    <td className="p-2 border">{g.total}</td>
                    <td className="p-2 border">{percent}%</td>
                    <td className="p-2 border text-center">
                      <button
                        className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                        onClick={() => loadSections(g.grade_id)}
                      >
                        View Sections
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* ----------- SECTION TABLE ----------- */}
        {selectedGrade && (
          <div className="bg-white p-4 rounded shadow">
            <h2 className="text-xl font-semibold mb-3">
              Sections —{" "}
              {grades.find((g) => g.grade_id === selectedGrade)?.grade_name}
            </h2>

            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 border">Section</th>
                  <th className="p-2 border">Present</th>
                  <th className="p-2 border">Absent</th>
                  <th className="p-2 border">Late</th>
                  <th className="p-2 border">Total</th>
                  <th className="p-2 border">%</th>
                </tr>
              </thead>

              <tbody>
                {sections.map((s) => {
                  const percent = s.total
                    ? ((s.present / s.total) * 100).toFixed(1)
                    : "0";

                  return (
                    <tr key={s.section_id} className="hover:bg-gray-50">
                      <td className="p-2 border">{s.section_name}</td>
                      <td className="p-2 border">{s.present}</td>
                      <td className="p-2 border">{s.absent}</td>
                      <td className="p-2 border">{s.late}</td>
                      <td className="p-2 border">{s.total}</td>
                      <td className="p-2 border">{percent}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
