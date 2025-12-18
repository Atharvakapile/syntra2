"use client";

import { useState } from "react";
import axios from "axios";

export default function InstituteResetPasswordPage() {
  const [step, setStep] = useState(1); // 1 = Email, 2 = Code + New Password
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const API_URL = "http://127.0.0.1:8000/api/institute";

  // Safe error extractor (prevents React object rendering error)
  const extractErrorMessage = (err: unknown): string => {
    if (axios.isAxiosError(err)) {
      const data = err.response?.data;

      if (typeof data === "string") return data;
      if (typeof data?.detail === "string") return data.detail;
      if (typeof data?.msg === "string") return data.msg;

      // Fallback: stringify cleanly
      return JSON.stringify(data);
    }

    if (err instanceof Error) return err.message;
    return "Unknown error occurred.";
  };

  // Step 1: Request reset code
  const requestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/request-password-reset`, {
        email,
      });

      setMessage(res.data.message);
      setStep(2);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Reset password
  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/reset-password`, {
        email,
        code,
        new_password: newPassword,
      });

      setMessage(res.data.message);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 p-6">
      <div className="bg-white dark:bg-gray-800 p-8 rounded shadow max-w-md w-full">

        {step === 1 ? (
          <form onSubmit={requestCode} className="space-y-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
              Reset Institute Password
            </h2>

            <input
              type="email"
              placeholder="Registered institute email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-3 border rounded focus:ring-blue-500 
                         dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded font-semibold ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Sending..." : "Send Reset Code"}
            </button>

            {error && <p className="text-red-600">{error}</p>}
            {message && <p className="text-green-600">{message}</p>}
          </form>
        ) : (
          <form onSubmit={resetPassword} className="space-y-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">
              Enter Code & New Password
            </h2>

            <input
              type="text"
              placeholder="Reset code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              className="w-full p-3 border rounded focus:ring-blue-500 
                         dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
              disabled={loading}
            />

            <input
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="w-full p-3 border rounded focus:ring-blue-500 
                         dark:bg-gray-700 dark:border-gray-600 dark:text-gray-100"
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded font-semibold ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>

            {error && <p className="text-red-600">{error}</p>}
            {message && <p className="text-green-600">{message}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
