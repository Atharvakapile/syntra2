"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import InstituteSidebar from "../sidebar/page"; // <--- ADD THIS

export default function InstituteProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState<any>(null);
  const [form, setForm] = useState({
    name: "",
    contact_person: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "",
    website: "",
    about: "",
  });

  const [logoPreview, setLogoPreview] = useState("");

  // Fetch profile on load
  useEffect(() => {
    let token = null;

    if (typeof window !== "undefined") {
      token = localStorage.getItem("institute_token");
    }

    if (!token) {
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await axios.get(
          "http://127.0.0.1:8000/api/institute/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setProfile(res.data);
        setForm({
          name: res.data.name || "",
          contact_person: res.data.contact_person || "",
          phone: res.data.phone || "",
          address: res.data.address || "",
          city: res.data.city || "",
          state: res.data.state || "",
          country: res.data.country || "",
          website: res.data.website || "",
          about: res.data.about || "",
        });
setLogoPreview(
  res.data.logo_url
    ? `http://127.0.0.1:8000/${res.data.logo_url}`
    : "/placeholder.png"
);
      } catch (err: any) {
        const status = err.response?.status;
        if (status === 401 || status === 403) {
          router.push("/institute/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  if (loading) return <div className="p-10">Loading...</div>;

  const handleSave = async () => {
    setSaving(true);
    const token = localStorage.getItem("institute_token");

    try {
      await axios.put(
        "http://127.0.0.1:8000/api/institute/profile",
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Profile updated successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: any) => {
  const file = e.target.files?.[0];
  if (!file || !profile) return;

  const token = localStorage.getItem("institute_token");

  const formData = new FormData();
  formData.append("file", file);

  try {
    const res = await axios.post(
      "http://127.0.0.1:8000/api/institute/profile/logo",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    // backend returns: { message, url }
    setLogoPreview(`http://127.0.0.1:8000/${res.data.url}`);

    alert("Logo updated successfully");
  } catch (err) {
    console.error(err);
    alert("Failed to upload logo");
  }
};

  const handleResetPassword = async () => {
    try {
      await axios.post(
        "http://127.0.0.1:8000/api/institute/request-password-reset",
        { email: profile.email }
      );
      alert("A reset code has been sent to your email.");
    } catch (err) {
      console.error(err);
      alert("Failed to send reset code");
    }
  };

  return (
    <div className="flex">
      <InstituteSidebar /> {/* ← Sidebar added */}

      <div className="p-8 max-w-4xl mx-auto flex-1">
        <h1 className="text-3xl font-semibold mb-6">Institute Profile</h1>

        {/* Logo Upload */}
        <div className="mb-6">
          <label className="block text-lg font-medium mb-2">Logo</label>
          <div className="flex items-center gap-4">
            <img
              src={logoPreview || "/placeholder.png"}
              alt="Logo"
              className="w-24 h-24 rounded border object-cover"
            />
            <input type="file" accept="image/*" onChange={handleLogoUpload} />
          </div>
        </div>

        {/* Profile Form */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.keys(form).map((key) => (
            <div key={key}>
              <label className="block text-sm font-medium mb-1">
                {key.replace("_", " ").toUpperCase()}
              </label>
              <input
                type="text"
                value={(form as any)[key]}
                onChange={(e) =>
                  setForm({ ...form, [key]: e.target.value })
                }
                className="w-full border rounded p-2"
              />
            </div>
          ))}
        </div>

        <div className="mt-6">
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        <div className="mt-10 border-t pt-6">
          <h2 className="text-xl font-semibold mb-3">Reset Password</h2>
          <button
            onClick={handleResetPassword}
            className="px-5 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Send Reset Password Code
          </button>
        </div>
      </div>
    </div>
  );
}
