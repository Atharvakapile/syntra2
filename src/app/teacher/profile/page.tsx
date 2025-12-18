"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import TeacherSidebar from "../sidebar/page"; // ⭐ IMPORT SIDEBAR

export default function TeacherProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  const [teacher, setTeacher] = useState<any>(null);
  const [institute, setInstitute] = useState<any>(null);

  // Form
  const [form, setForm] = useState({
    name: "",
    phone: "",
    subject: "",
    qualification: "",
    experience_years: "",
  });

  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Load Teacher Details
  useEffect(() => {
    const token = localStorage.getItem("teacher_token");
    if (!token) {
      router.push("/teacher/login");
      return;
    }

    const load = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/teacher/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const t = res.data.teacher;
        const inst = res.data.institute;

        setTeacher(t);
        setInstitute(inst);

        setForm({
          name: t.name,
          phone: t.phone || "",
          subject: t.subject || "",
          qualification: t.qualification || "",
          experience_years: t.experience_years?.toString() || "",
        });

        if (t.profile_image_url) {
          setPreview(t.profile_image_url);
        }
      } catch (err) {
        console.error(err);
        localStorage.removeItem("teacher_token");
        router.push("/teacher/login");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [router]);

  if (loading) return <div className="p-6">Loading...</div>;

  // -----------------------------------------
  // UPDATE PROFILE
  // -----------------------------------------
  const handleSave = async () => {
    const token = localStorage.getItem("teacher_token");
    if (!token) return;

    try {
      await axios.put(
        `http://localhost:8000/api/teacher/update-profile`,
        {
          ...form,
          experience_years:
            form.experience_years === ""
              ? null
              : Number(form.experience_years),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert("Profile updated successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to update profile");
    }
  };

  // -----------------------------------------
  // UPLOAD PROFILE IMAGE
  // -----------------------------------------
  const handleImageUpload = async () => {
    if (!profileImage) {
      alert("Select an image first");
      return;
    }

    const token = localStorage.getItem("teacher_token");
    const formData = new FormData();
    formData.append("file", profileImage);

    try {
      const res = await axios.post(
        "http://localhost:8000/api/teacher/upload-profile-image",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setPreview(res.data.url);
      alert("Profile image updated successfully");
    } catch (err) {
      console.error(err);
      alert("Image upload failed");
    }
  };

  // -----------------------------------------
  // RESET PASSWORD
  // -----------------------------------------
  const handleResetPassword = () => {
    router.push("/teacher/reset-password");
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      {/* ⭐ USE TEACHER SIDEBAR HERE */}
      <TeacherSidebar />

      {/* MAIN CONTENT */}
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-semibold mb-6">Teacher Profile</h1>

        <div className="bg-white p-6 rounded shadow max-w-2xl">
          {/* Profile Image */}
          <div className="flex items-center gap-6 mb-6">
            <img
              src={preview || "/no-profile.png"}
              alt="Profile"
              className="w-28 h-28 rounded-full object-cover border"
            />
            <div>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setProfileImage(file);
                  if (file) setPreview(URL.createObjectURL(file));
                }}
              />
              <button
                onClick={handleImageUpload}
                className="mt-2 px-4 py-1 bg-indigo-600 text-white rounded"
              >
                Upload Image
              </button>
            </div>
          </div>

          {/* Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-medium">Name</label>
              <input
                className="w-full border rounded p-2"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label className="font-medium">Phone</label>
              <input
                className="w-full border rounded p-2"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>

            <div>
              <label className="font-medium">Subject</label>
              <input
                className="w-full border rounded p-2"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
              />
            </div>

            <div>
              <label className="font-medium">Qualification</label>
              <input
                className="w-full border rounded p-2"
                value={form.qualification}
                onChange={(e) =>
                  setForm({ ...form, qualification: e.target.value })
                }
              />
            </div>

            <div>
              <label className="font-medium">Experience Years</label>
              <input
                type="number"
                className="w-full border rounded p-2"
                value={form.experience_years}
                onChange={(e) =>
                  setForm({ ...form, experience_years: e.target.value })
                }
              />
            </div>
          </div>

          <button
            onClick={handleSave}
            className="mt-6 px-5 py-2 bg-green-600 text-white rounded"
          >
            Save Changes
          </button>

          {/* Reset Password */}
          <button
            onClick={handleResetPassword}
            className="mt-6 ml-4 px-5 py-2 bg-red-600 text-white rounded"
          >
            Reset Password
          </button>
        </div>
      </div>
    </div>
  );
}
