"use client";

import { useEffect, useState } from "react";
import * as React from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../sidebar/page";
import axios from "axios";

export default function InstitutionDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = React.use(params);

  const router = useRouter();
  const [inst, setInst] = useState<any>(null);
  const [teacherCount, setTeacherCount] = useState<number>(0);

  // ⚡ Section list + student counts
  const [sections, setSections] = useState<any[]>([]);
  const [sectionCounts, setSectionCounts] = useState<any>({});

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      router.push("/admin/login");
      return;
    }

    // ------------------ LOAD INSTITUTE DETAILS ------------------
    const loadDetails = async () => {
      try {
        const res = await axios.get(
          `http://127.0.0.1:8000/api/admin/institutions/${id}`
        );
        setInst(res.data);
      } catch (err) {
        console.error("Failed to load institution details");
      }
    };

    // ------------------ LOAD TEACHER COUNT ------------------
    const loadTeacherCount = async () => {
      try {
        const res = await axios.get(
          `http://127.0.0.1:8000/api/admin/institutions/${id}/teachers/count`
        );
        setTeacherCount(res.data.count);
      } catch (err) {
        console.error("Failed to load teacher count");
      }
    };

    // ------------------ LOAD SECTIONS ------------------
    const loadSections = async () => {
      try {
        const res = await axios.get(
          `http://127.0.0.1:8000/api/admin/institutions/${id}/sections`
        );

        // FIX: backend returns { sections: [...] }
        setSections(res.data.sections || []);
      } catch (err) {
        console.error("Failed to load sections");
      }
    };

    // ------------------ LOAD STUDENT COUNTS ------------------
    const loadStudentCounts = async () => {
      try {
        const res = await axios.get(
          `http://127.0.0.1:8000/api/admin/institutions/${id}/students`
        );

        // FIX: backend returns { students: [...] }
        const students = res.data.students || [];

        const counts: any = {};

        students.forEach((s: any) => {
          if (!s.section_id) return;
          counts[s.section_id] = (counts[s.section_id] || 0) + 1;
        });

        setSectionCounts(counts);
      } catch (err) {
        console.error("Failed to load student counts");
      }
    };

    loadDetails();
    loadTeacherCount();
    loadSections();
    loadStudentCounts();
  }, [id, router]);

  if (!inst) {
    return (
      <div className="ml-64 p-6 text-gray-600 dark:text-gray-300">
        Loading institution...
      </div>
    );
  }

  // Helper: get section name
  const getSectionName = (sectionId: string) => {
    const sec = sections.find(
      (s) => s._id === sectionId || s.id === sectionId
    );
    return sec ? sec.name : sectionId;
  };

  return (
    <div className="min-h-screen flex bg-gray-100 dark:bg-gray-900">
      <aside className="w-64 fixed h-full border-r border-gray-200 dark:border-gray-700">
        <Sidebar />
      </aside>

      <main className="ml-64 p-6 w-full">
        <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">
          {inst.name}
        </h1>

        <div className="bg-white dark:bg-gray-800 p-6 rounded shadow space-y-5">
          {/* LOGO */}
          <div>
            <p className="font-semibold mb-1">Logo:</p>
            <img
              src={
                inst.logo_url
                  ? `http://127.0.0.1:8000/${inst.logo_url}`
                  : "/placeholder.png"
              }
              alt="Institute Logo"
              className="w-32 h-32 rounded border object-cover"
            />
          </div>

          {/* ABOUT */}
          <div>
            <p className="font-semibold mb-1">About:</p>
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
              {inst.about || "No information provided"}
            </p>
          </div>

          {/* BASIC DETAILS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
            <p><strong>Email:</strong> {inst.email}</p>
            <p><strong>Type:</strong> {inst.type}</p>
            <p><strong>Registration #:</strong> {inst.registration_number}</p>
            <p><strong>Contact Person:</strong> {inst.contact_person}</p>
            <p><strong>Phone:</strong> {inst.phone}</p>
            <p><strong>Website:</strong> {inst.website}</p>
            <p><strong>City:</strong> {inst.city}</p>
            <p><strong>State:</strong> {inst.state}</p>
            <p><strong>Country:</strong> {inst.country}</p>
            <p><strong>Status:</strong> {inst.status}</p>
            <p><strong>Created At:</strong> {new Date(inst.created_at).toLocaleString()}</p>
          </div>

          {/* TEACHER COUNT */}
          <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-700 rounded">
            <p className="text-lg">
              👩‍🏫 <strong>Total Teachers:</strong> {teacherCount}
            </p>
          </div>

          {/* SECTION-WISE STUDENT COUNTS */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900 rounded">
            <p className="text-xl font-semibold mb-3 text-blue-800 dark:text-blue-200">
              📘 Section-wise Student Count
            </p>

            {Object.keys(sectionCounts).length === 0 ? (
              <p className="text-gray-600 dark:text-gray-300">No students found.</p>
            ) : (
              <ul className="space-y-2">
                {Object.entries(sectionCounts).map(([sectionId, count]: any) => (
                  <li
                    key={sectionId}
                    className="p-2 bg-white dark:bg-gray-800 border rounded shadow-sm"
                  >
                    <strong>Section:</strong> {getSectionName(sectionId)}
                    <span className="ml-4"><strong>Students:</strong> {count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
