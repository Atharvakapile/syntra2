"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function InstituteSignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    type: "school",
    registration_number: "",
    contact_person: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "",
    website: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Handle form input
  const handleChange = (key: string, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  // Safe error extractor
  const extractError = (err: unknown): string => {
    if (axios.isAxiosError(err)) {
      const data = err.response?.data;
      if (typeof data === "string") return data;
      if (data?.detail) return data.detail;
      if (data?.msg) return data.msg;
      return JSON.stringify(data);
    }
    if (err instanceof Error) return err.message;
    return "Unknown error occurred.";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!form.name || !form.email || !form.password) {
      setError("Name, Email, and Password are required.");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/institute/signup",
        form
      );

      setMessage(res.data.message || "Registration submitted successfully.");
      
      // Optional: redirect after a delay
      // setTimeout(() => router.push("/institute/login"), 1500);

    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-gray-900">
      <div className="w-full max-w-2xl bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
        <h1 className="text-2xl font-bold mb-4 dark:text-white">Institution Registration</h1>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          Register your institution. After review, the admin will approve your account.
        </p>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">

          <input value={form.name} onChange={(e)=>handleChange("name", e.target.value)} placeholder="Institution name" className="input" />
          
          <select value={form.type} onChange={(e)=>handleChange("type", e.target.value)} className="input">
            <option value="school">School</option>
            <option value="college">College</option>
            <option value="coaching">Coaching</option>
            <option value="ngo">NGO</option>
            <option value="other">Other</option>
          </select>

          <input value={form.registration_number} onChange={(e)=>handleChange("registration_number", e.target.value)} placeholder="Registration number" className="input" />
          <input value={form.contact_person} onChange={(e)=>handleChange("contact_person", e.target.value)} placeholder="Contact person" className="input" />

          <input value={form.email} onChange={(e)=>handleChange("email", e.target.value)} type="email" placeholder="Email" className="input" />
          <input value={form.password} onChange={(e)=>handleChange("password", e.target.value)} type="password" placeholder="Password" className="input" />

          <input value={form.phone} onChange={(e)=>handleChange("phone", e.target.value)} placeholder="Phone" className="input" />
          <input value={form.address} onChange={(e)=>handleChange("address", e.target.value)} placeholder="Address" className="input" />

          <div className="grid grid-cols-2 gap-2">
            <input value={form.city} onChange={(e)=>handleChange("city", e.target.value)} placeholder="City" className="input" />
            <input value={form.state} onChange={(e)=>handleChange("state", e.target.value)} placeholder="State" className="input" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input value={form.country} onChange={(e)=>handleChange("country", e.target.value)} placeholder="Country" className="input" />
            <input value={form.website} onChange={(e)=>handleChange("website", e.target.value)} placeholder="Website" className="input" />
          </div>

          <button disabled={loading} className="btn-primary">
            {loading ? "Submitting..." : "Register"}
          </button>

          {message && <p className="text-green-600 dark:text-green-400">{message}</p>}
          {error && <p className="text-red-600 dark:text-red-400">{error}</p>}
        </form>
      </div>
    </div>
  );
}
