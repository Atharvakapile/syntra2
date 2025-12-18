"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import StudentSidebar from "../sidebar/page";

const API = process.env.NEXT_PUBLIC_API_URL || "";

export default function StudentProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState<any>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("student_token");
    if (!token) {
      router.push("/student/login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${API}/api/student/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setStudent(res.data.student);
        setImagePreview(res.data.student.profile_image_url || null);
      } catch (err) {
        console.error(err);
        router.push("/student/login");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  // ---------------- PROFILE IMAGE UPLOAD ----------------
  const uploadImage = async (e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    const token = localStorage.getItem("student_token");
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post(
        `${API}/api/student/upload-profile-image`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setImagePreview(res.data.url);
      alert("Profile image updated!");
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  if (loading) return <div className="p-10 text-lg">Loading...</div>;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <StudentSidebar />

      <main className="flex-1 p-8">
        <h1 className="text-3xl font-semibold mb-6">My Profile</h1>

        <div className="bg-white p-8 rounded-xl shadow-lg max-w-3xl space-y-6">
          {/* PROFILE IMAGE */}
          <div className="flex flex-col items-center">
            <img
              src={imagePreview || "/no-profile.png"}
              className="w-32 h-32 rounded-full border object-cover shadow"
            />
            <input
              type="file"
              onChange={uploadImage}
              className="mt-3 cursor-pointer"
            />
          </div>

          {/* DETAILS GRID */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            {/* BASIC INFO */}
            <div className="col-span-2 font-semibold text-indigo-600 border-b pb-1">
              Basic Information
            </div>

            <input
              disabled
              value={student.name}
              className="p-2 border rounded bg-gray-100"
            />
            <input
              disabled
              value={student.email}
              className="p-2 border rounded bg-gray-200 font-semibold"
            />

            <input
              disabled
              value={student.phone || "—"}
              className="p-2 border rounded bg-gray-100"
            />
            <input
              disabled
              value={student.gender || "—"}
              className="p-2 border rounded bg-gray-100"
            />

            <input
              disabled
              value={student.dob || "—"}
              className="p-2 border rounded bg-gray-100"
            />

            {/* ADDRESS */}
            <div className="col-span-2 font-semibold text-indigo-600 border-b pb-1">
              Address
            </div>

            <input
              disabled
              value={student.address || "—"}
              className="p-2 border rounded bg-gray-100 col-span-2"
            />

            <input
              disabled
              value={student.city || "—"}
              className="p-2 border rounded bg-gray-100"
            />
            <input
              disabled
              value={student.state || "—"}
              className="p-2 border rounded bg-gray-100"
            />

            <input
              disabled
              value={student.country || "—"}
              className="p-2 border rounded bg-gray-100"
            />
            <input
              disabled
              value={student.zip_code || "—"}
              className="p-2 border rounded bg-gray-100"
            />

            {/* PARENT */}
            <div className="col-span-2 font-semibold text-indigo-600 border-b pb-1">
              Parent / Guardian
            </div>

            <input
              disabled
              value={student.parent_name || "—"}
              className="p-2 border rounded bg-gray-100"
            />
            <input
              disabled
              value={student.parent_phone || "—"}
              className="p-2 border rounded bg-gray-100"
            />
            <input
              disabled
              value={student.parent_email || "—"}
              className="p-2 border rounded bg-gray-100 col-span-2"
            />

            {/* ACADEMIC */}
            <div className="col-span-2 font-semibold text-indigo-600 border-b pb-1">
              Academic Details
            </div>

            <input
              disabled
              value={student.department_name || "—"}
              className="p-2 border rounded bg-gray-100"
            />
            <input
              disabled
              value={student.program_name || "—"}
              className="p-2 border rounded bg-gray-100"
            />

            <input
              disabled
              value={student.grade_name || "—"}
              className="p-2 border rounded bg-gray-100"
            />
            <input
              disabled
              value={student.section_name || "—"}
              className="p-2 border rounded bg-gray-100"
            />

            <input
              disabled
              value={student.roll_number || "—"}
              className="p-2 border rounded bg-gray-100"
            />
            <input
              disabled
              value={student.admission_year || "—"}
              className="p-2 border rounded bg-gray-100"
            />

            {/* INSTITUTE */}
            <div className="col-span-2 font-semibold text-indigo-600 border-b pb-1">
              Institute Details
            </div>

            <input
              disabled
              value={student.institute_name}
              className="p-2 border rounded bg-gray-100 col-span-2"
            />
          </div>

          {/* PASSWORD RESET */}
          <button
            onClick={() => router.push("/student/reset-password")}
            className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700 w-full mt-4"
          >
            Reset Password
          </button>
        </div>
      </main>
    </div>
  );
}
