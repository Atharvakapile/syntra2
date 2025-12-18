"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import TeacherSidebar from "../sidebar/page";

export default function TeacherDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [teacher, setTeacher] = useState<any>(null);
  const [institute, setInstitute] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("teacher_token");

    if (!token) {
      router.push("/teacher/login");   // ✅ FIXED
      return;
    }

    const fetchData = async () => {
      try {
        const res = await axios.get(
          "http://localhost:8000/api/teacher/me",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setTeacher(res.data.teacher);
        setInstitute(res.data.institute);
      } catch (error) {
        console.error("Auth failed:", error);
        localStorage.removeItem("teacher_token");

        router.push("/teacher/login");  // ✅ FIXED
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  if (loading) return <div className="p-10">Loading...</div>;

  return (
    <div className="flex">
      <TeacherSidebar />

      <div className="flex-1 p-8">
        <h1 className="text-3xl font-semibold mb-4">Welcome, {teacher?.name}</h1>

        <div className="bg-white p-6 rounded shadow max-w-xl">
          <h2 className="text-xl font-bold mb-3 text-gray-800">Your Details</h2>

          <p><strong>Email:</strong> {teacher.email}</p>
          <p><strong>Subject:</strong> {teacher.subject || "—"}</p>
          <p><strong>Qualification:</strong> {teacher.qualification || "—"}</p>
          <p><strong>Experience:</strong> {teacher.experience_years || "—"} years</p>

          <h2 className="text-xl font-bold mt-6 mb-3 text-gray-800">
            Institute Information
          </h2>

          <p><strong>Name:</strong> {institute.name}</p>
          <p><strong>Email:</strong> {institute.email}</p>
          <p><strong>City:</strong> {institute.city}</p>
          <p><strong>Status:</strong> {institute.status}</p>
        </div>
      </div>
    </div>
  );
}
