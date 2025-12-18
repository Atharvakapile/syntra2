"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      let response;

      // --------------------------------------------------
      // 1) TRY INSTITUTE ADMIN LOGIN
      // --------------------------------------------------
      try {
        response = await axios.post(
          "http://127.0.0.1:8000/api/institute/login",
          { email, password }
        );
      } catch (_) {}

      // --------------------------------------------------
      // 2) IF NOT INSTITUTE → TRY TEACHER LOGIN
      // --------------------------------------------------
      if (!response) {
        try {
          response = await axios.post(
            "http://127.0.0.1:8000/api/teacher/login",
            { email, password }
          );
        } catch (_) {}
      }

      // --------------------------------------------------
      // 3) IF NOT TEACHER → TRY STUDENT LOGIN
      // --------------------------------------------------
      if (!response) {
        try {
          response = await axios.post(
            "http://127.0.0.1:8000/api/student/login",
            { email, password }
          );
        } catch (_) {}
      }

      // --------------------------------------------------
      // IF STILL NO RESPONSE → INVALID LOGIN
      // --------------------------------------------------
      if (!response) {
        setError("Invalid credentials for all roles");
        return;
      }

      const { token, role, institution, teacher, student } = response.data;

      if (!token || !role) {
        setError("Invalid response from server");
        return;
      }

      // --------------------------------------------------
      // INSTITUTE ADMIN LOGIN
      // --------------------------------------------------
      if (role === "institute_admin") {
        localStorage.setItem("institute_token", token);
        localStorage.setItem("role", role);
        localStorage.setItem("institution", JSON.stringify(institution));

        router.push("/institute/dashboard");
        return;
      }

      // --------------------------------------------------
      // TEACHER LOGIN
      // --------------------------------------------------
      if (role === "teacher") {
        localStorage.setItem("teacher_token", token);
        localStorage.setItem("role", role);
        localStorage.setItem("teacher", JSON.stringify(teacher));

        router.push("/teacher/dashboard");
        return;
      }

      // --------------------------------------------------
      // STUDENT LOGIN
      // --------------------------------------------------
      if (role === "student") {
        localStorage.setItem("student_token", token);
        localStorage.setItem("role", role);
        localStorage.setItem("student", JSON.stringify(student));

        router.push("/student/dashboard");
        return;
      }

      setError("Unknown account type");
    } catch (err: unknown) {
      setError("Network or server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 dark:bg-gray-900">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 p-8 rounded shadow">
        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">
          Login
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            className="w-full p-3 rounded border border-gray-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <input
            className="w-full p-3 rounded border border-gray-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className={`w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded font-semibold transition ${
              loading ? "opacity-60 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>

          {error && <p className="text-red-600 mt-2">{error}</p>}
        </form>

        <div className="mt-4 text-sm text-gray-600 dark:text-gray-300 space-y-1">
          <p className="italic">Teachers, Students, and Institutes can login from the same page.</p>

          <p onClick={() => router.push("/institute/reset-password")} className="text-blue-600 hover:underline cursor-pointer">
            Forgot password? (Institute Admin)
          </p>

          <p onClick={() => router.push("/teacher/reset-password")} className="text-blue-600 hover:underline cursor-pointer">
            Forgot password? (Teacher)
          </p>

          <p onClick={() => router.push("/student/reset-password")} className="text-blue-600 hover:underline cursor-pointer">
            Forgot password? (Student)
          </p>
        </div>
      </div>
    </div>
  );
}
