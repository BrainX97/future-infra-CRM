"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, ShieldCheck, HardHat } from "lucide-react";
import { useAuth, homeRouteForRole } from "@/lib/auth";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage("");

    if (role !== "admin" && role !== "staff") {
      setErrorMessage("Please select a valid role.");
      setIsSubmitting(false);
      return;
    }

    const result = await login(role, email, password);

    if (!result.ok) {
      setErrorMessage(result.message);
      setIsSubmitting(false);
      return;
    }

    // Respect a "next" redirect if one was set (e.g. by useRequireRole),
    // otherwise send them to the default landing page for their role.
    const next = searchParams.get("next");
    router.replace(next ? decodeURIComponent(next) : homeRouteForRole(result.user.role));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-emerald-50 px-6">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg">
            <LogIn className="text-white" size={24} />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Sign in
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Admin and staff use the same sign-in
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white shadow-lg rounded-xl p-6 flex flex-col gap-4">
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Role
            </label>
            <select required value={role} onChange={(e) => setRole(e.target.value)}
            className="w-full h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500">
              <option value="">Select Role</option>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
            </select>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Email
            </label>
            <input type="email" required autoFocus autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="w-full h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500"/>
          </div>
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Password
            </label>
            <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" className="w-full h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm transition-all duration-200 focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100 hover:border-green-500"/>
          </div>

          <button type="submit" disabled={isSubmitting} className="mt-2 h-11 rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 text-white font-semibold shadow-lg hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-lg">
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>

          <div className="flex items-center justify-center gap-6 pt-2 text-xs text-gray-400">
            <span className="flex items-center gap-1">
              <ShieldCheck size={14} /> Admin
            </span>
            <span className="flex items-center gap-1">
              <HardHat size={14} /> Staff
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}

// useSearchParams() requires a Suspense boundary in the App Router.
export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
