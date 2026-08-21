"use client";

import { useEffect, useState } from "react";
import { Users, Trash2, ShieldCheck, UserX, LogOut } from "lucide-react";
import { useAuth, useRequireRole, Role } from "@/lib/auth"; //authHeaders, API_BASE_URL

type ManagedUser = {
  id: number;
  full_name: string;
  email: string;
  role: Role;
  status: "active" | "inactive";
  created_at: string;
};

const EMPTY_NEW_USER = { full_name: "", email: "", password: "", role: "staff" as Role };

export default function AdminUsersPage() {
  const { user, isLoading: authLoading } = useRequireRole(["admin"]);
  const { token, logout } = useAuth();

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [newUser, setNewUser] = useState(EMPTY_NEW_USER);
  const [isCreating, setIsCreating] = useState(false);

  const fetchUsers = async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/users`, {
        headers: authHeaders(token),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message);
      setUsers(json.data);
    } catch (err) {
      console.error(err);
      setErrorMessage("Couldn't load users. Please refresh.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isCreating) return;
    setIsCreating(true);
    setErrorMessage("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(token),
        },
        body: JSON.stringify(newUser),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message ?? "Failed to create user");
      setNewUser(EMPTY_NEW_USER);
      fetchUsers();
    } catch (err: any) {
      setErrorMessage(err.message ?? "Failed to create user");
    } finally {
      setIsCreating(false);
    }
  };

  const toggleRole = async (target: ManagedUser) => {
    const nextRole: Role = target.role === "admin" ? "staff" : "admin";
    await updateUser(target, { role: nextRole });
  };

  const toggleStatus = async (target: ManagedUser) => {
    const nextStatus = target.status === "active" ? "inactive" : "active";
    await updateUser(target, { status: nextStatus });
  };

  const updateUser = async (target: ManagedUser, changes: Partial<ManagedUser>) => {
    setErrorMessage("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/${target.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders(token),
        },
        body: JSON.stringify({ ...target, ...changes }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message ?? "Update failed");
      fetchUsers();
    } catch (err: any) {
      setErrorMessage(err.message ?? "Update failed");
    }
  };

  const handleDelete = async (target: ManagedUser) => {
    if (!confirm(`Delete ${target.full_name}? This can't be undone.`)) return;
    setErrorMessage("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/${target.id}`, {
        method: "DELETE",
        headers: authHeaders(token),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message ?? "Delete failed");
      fetchUsers();
    } catch (err: any) {
      setErrorMessage(err.message ?? "Delete failed");
    }
  };

  if (authLoading || !user) return null; // useRequireRole handles the redirect

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg">
            <Users className="text-white" size={24} />
          </div>
          <div>
            <h2 className="text-4xl font-extrabold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              User Management
            </h2>
            <p className="text-gray-500 text-sm mt-1">Add, promote, or deactivate accounts</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            Signed in as <span className="font-semibold text-gray-700">{user.full_name}</span>
          </span>
          <button
            onClick={logout}
            className="flex items-center gap-2 h-10 px-4 rounded-xl border border-gray-300 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="bg-white shadow-lg rounded-lg p-6 mb-8 grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
      >
        <div>
          <label className="block mb-2 text-sm font-semibold text-gray-700">Full name</label>
          <input
            type="text"
            required
            value={newUser.full_name}
            onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
            className="w-full h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
          />
        </div>
        <div>
          <label className="block mb-2 text-sm font-semibold text-gray-700">Email</label>
          <input
            type="email"
            required
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            className="w-full h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
          />
        </div>
        <div>
          <label className="block mb-2 text-sm font-semibold text-gray-700">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            className="w-full h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
          />
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block mb-2 text-sm font-semibold text-gray-700">Role</label>
            <select
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value as Role })}
              className="w-full h-10 px-3 text-sm bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:border-green-600 focus:ring-4 focus:ring-green-100"
            >
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={isCreating}
            className="h-10 px-5 self-end bg-gradient-to-r from-slate-800 to-slate-900 text-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 disabled:opacity-60"
          >
            {isCreating ? "Adding..." : "Add user"}
          </button>
        </div>
      </form>

      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Name</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Role</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-gray-400">
                  No users yet.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">{u.full_name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        u.role === "admin"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        u.status === "active"
                          ? "bg-sky-100 text-sky-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => toggleRole(u)}
                        disabled={u.id === user.id}
                        title="Toggle admin/staff role"
                        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ShieldCheck size={16} />
                      </button>
                      <button
                        onClick={() => toggleStatus(u)}
                        disabled={u.id === user.id}
                        title="Toggle active/inactive"
                        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <UserX size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(u)}
                        disabled={u.id === user.id}
                        title="Delete user"
                        className="p-2 rounded-lg hover:bg-red-50 text-red-600 disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
