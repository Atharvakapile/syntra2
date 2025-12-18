"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

// ⭐ IMPORT STUDENT SIDEBAR
import StudentSidebar from "../sidebar/page";

export default function StudentDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState<any>(null);
  const [institute, setInstitute] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("student_token");

    if (!token) {
      router.push("/student/login");
      return;
    }

    const fetchData = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/student/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setStudent(res.data.student);
        setInstitute(res.data.institute);
      } catch (error) {
        console.error("Auth failed:", error);
        localStorage.removeItem("student_token");
        router.push("/student/login");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  if (loading) return <div className="p-10">Loading...</div>;

  return (
    <div className="flex min-h-screen bg-gray-50">

      {/* ⭐ USE STUDENT SIDEBAR HERE */}
      <StudentSidebar />

      <main className="flex-1 p-8">
        <h1 className="text-3xl font-semibold mb-6">
          Welcome, {student?.name}
        </h1>

        <div className="bg-white p-6 rounded shadow max-w-xl">
          <h2 className="text-xl font-bold mb-3 text-gray-800">
            Your Details
          </h2>

          <p><strong>Email:</strong> {student.email}</p>
          <p><strong>Phone:</strong> {student.phone || "—"}</p>
          <p><strong>Gender:</strong> {student.gender || "—"}</p>
          <p><strong>Roll No:</strong> {student.roll_number || "—"}</p>
          <p><strong>Class:</strong> {student.grade_id} – {student.section_id}</p>

          <h2 className="text-xl font-bold mt-6 mb-3 text-gray-800">
            Institute Information
          </h2>

          <p><strong>Name:</strong> {institute.name}</p>
          <p><strong>Email:</strong> {institute.email}</p>
          <p><strong>City:</strong> {institute.city}</p>
        </div>
      </main>
    </div>
  );
}
