"use client";

import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-sans">
      
      {/* ---------------- NAVBAR ---------------- */}
      <header className="w-full bg-white shadow-sm p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-indigo-700">Syntra</h1>

        <nav className="flex gap-6 text-gray-700">
          <button
            onClick={() => router.push("/institute/login")}
            className="hover:text-indigo-600 transition"
          >
            Institute Login
          </button>

          <button
            onClick={() => router.push("/student/login")}
            className="hover:text-indigo-600 transition"
          >
            Student Login
          </button>

          <button
            onClick={() => router.push("/teacher/login")}
            className="hover:text-indigo-600 transition"
          >
            Teacher Login
          </button>
        </nav>
      </header>

      {/* ---------------- HERO SECTION ---------------- */}
      <main className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">
          Welcome to <span className="text-indigo-700">Syntra</span>
        </h2>

        <p className="text-lg text-gray-600 max-w-2xl mb-8">
          A complete Institute Management System for schools, colleges,
          coaching centers, and NGOs. Manage teachers, students, classes,
          attendance, and more — all in one platform.
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => router.push("/institute/signup")}
            className="bg-indigo-600 text-white px-6 py-3 rounded-lg shadow hover:bg-indigo-700"
          >
            Register Your Institute
          </button>

          <button
            onClick={() => router.push("/institute/login")}
            className="bg-gray-200 text-gray-800 px-6 py-3 rounded-lg shadow hover:bg-gray-300"
          >
            Login
          </button>
        </div>
      </main>

      {/* ---------------- FOOTER ---------------- */}
      <footer className="w-full p-4 bg-white border-t text-center text-gray-500">
        © {new Date().getFullYear()} Syntra. All rights reserved.
      </footer>
    </div>
  );
}
