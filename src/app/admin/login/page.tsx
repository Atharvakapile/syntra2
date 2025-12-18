"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { FaUserLock } from "react-icons/fa";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/admin/login",
        { email, password }
      );

      if (response.data.token) {
        localStorage.setItem("admin_token", response.data.token);
        localStorage.setItem("admin_data", JSON.stringify(response.data.admin));
        router.push("/admin/dashboard");
      } else {
        setError("Unexpected server response");
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data.detail || "Invalid email or password");
      } else {
        setError("Server error or network issue");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-tr from-purple-900 via-indigo-900 to-blue-900">

      {/* Left panel */}
      <div className="md:w-1/2 flex flex-col justify-center items-center p-12 text-white relative overflow-hidden">
        <div className="mb-8 text-center z-10 relative">
          <FaUserLock className="mx-auto mb-4 w-20 h-20 text-indigo-400 animate-pulse" />
          <h1 className="text-4xl font-extrabold mb-2 tracking-tight">Admin Portal</h1>
          <p className="max-w-md mx-auto text-indigo-300 font-light leading-relaxed">
            Secure access to the admin dashboard with enhanced controls and analytics.
          </p>
        </div>

        {/* animated background blobs */}
        <div className="absolute top-0 left-0 w-72 h-72 bg-indigo-700 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob delay-2000" />
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-purple-700 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob delay-4000" />
      </div>

      {/* Right panel */}
      <div className="md:w-1/2 flex items-center justify-center p-10 bg-white dark:bg-gray-900 rounded-tl-3xl rounded-bl-3xl shadow-lg">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-sm text-gray-900 dark:text-gray-100"
          noValidate
        >
          <h2 className="text-3xl font-bold mb-8 border-b-4 border-indigo-600 pb-2">
            Admin Login
          </h2>

          <label htmlFor="email" className="block mb-2 text-sm font-medium">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="admin@syntra.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            autoComplete="email"
            required
            className="w-full p-3 mb-6 rounded-lg border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-indigo-600 outline-none transition"
          />

          <label htmlFor="password" className="block mb-2 text-sm font-medium">Password</label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            autoComplete="current-password"
            required
            className="w-full p-3 mb-8 rounded-lg border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-indigo-600 outline-none transition"
          />

          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition 
              focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 
              ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          {error && (
            <p className="mt-4 text-red-600 dark:text-red-400 text-center font-medium">
              {error}
            </p>
          )}
        </form>
      </div>

    </div>
  );
}
