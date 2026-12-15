"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import {
  Users,
  UserPlus,
  Search,
  ShieldCheck,
  UserRound,
  Mail,
  X,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5250/api";

type User = {
  id: string;
  fullName: string;
  email: string;
  role: "Administrator" | "Staff";
  isActive: boolean;
  createdAt: string;
};

type UserForm = {
  fullName: string;
  email: string;
  password: string;
  role: "Administrator" | "Staff";
};

const emptyForm: UserForm = {
  fullName: "",
  email: "",
  password: "",
  role: "Staff",
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState<UserForm>(emptyForm);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  const getHeaders = useCallback(() => {
    const token = sessionStorage.getItem("stockflow_access_token");

    return {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    };
  }, []);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/Users`, {
        headers: getHeaders(),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || `Users API returned HTTP ${response.status}.`,
        );
      }

      setUsers(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  }, [getHeaders]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function openAddModal() {
    setEditingUser(null);
    setForm(emptyForm);
    setIsActive(true);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  function openEditModal(user: User) {
    setEditingUser(user);
    setForm({
      fullName: user.fullName,
      email: user.email,
      password: "",
      role: user.role,
    });
    setIsActive(user.isActive);
    setError("");
    setSuccess("");
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const url = editingUser
        ? `${API_URL}/Users/${editingUser.id}`
        : `${API_URL}/Users`;

      const response = await fetch(url, {
        method: editingUser ? "PUT" : "POST",
        headers: getHeaders(),
        body: JSON.stringify(
          editingUser
            ? {
                fullName: form.fullName,
                role: form.role,
                isActive,
              }
            : form,
        ),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            (Array.isArray(data?.errors)
              ? data.errors.join(", ")
              : "Unable to save user."),
        );
      }

      setSuccess(
        editingUser
          ? "User updated successfully."
          : "User created successfully.",
      );

      setModalOpen(false);
      setForm(emptyForm);

      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteUser(user: User) {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete ${user.fullName} (${user.email})? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingUserId(user.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/Users/${user.id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message ||
            (Array.isArray(data?.errors)
              ? data.errors.join(", ")
              : "Unable to delete user."),
        );
      }

      setUsers((currentUsers) =>
        currentUsers.filter((item) => item.id !== user.id),
      );

      setSuccess(`${user.fullName} was deleted successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete user.");
    } finally {
      setDeletingUserId(null);
    }
  }

  const filteredUsers = users.filter((user) => {
    const term = search.toLowerCase();

    return (
      user.fullName.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.role.toLowerCase().includes(term)
    );
  });

  const activeCount = users.filter((user) => user.isActive).length;
  const adminCount = users.filter(
    (user) => user.role === "Administrator",
  ).length;

  return (
    <main className="w-full min-w-0 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text)]">
              Users
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Manage StockFlow accounts, roles and access.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <UserPlus size={17} />
            Add User
          </button>
        </div>

        {/* Feedback */}
        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-700 dark:text-green-400">
            <CheckCircle2 size={18} />
            {success}
          </div>
        )}

        {error && !modalOpen && (
          <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400">
            <XCircle size={18} />
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SummaryCard
            label="Total Users"
            value={users.length}
            icon={<Users size={20} />}
          />
          <SummaryCard
            label="Active Users"
            value={activeCount}
            icon={<CheckCircle2 size={20} />}
          />
          <SummaryCard
            label="Administrators"
            value={adminCount}
            icon={<ShieldCheck size={20} />}
          />
        </div>

        {/* User Table */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="flex flex-col gap-4 border-b border-[var(--border)] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-[var(--text)]">All Users</h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Registered StockFlow accounts
              </p>
            </div>

            <div className="flex gap-2">
              <div className="flex h-10 flex-1 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 sm:w-64">
                <Search size={16} className="text-[var(--muted)]" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search users..."
                  className="w-full bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--muted)]"
                />
              </div>

              <button
                onClick={loadUsers}
                title="Refresh users"
                className="grid h-10 w-10 place-items-center rounded-xl border border-[var(--border)] text-[var(--muted)] transition hover:bg-[var(--background)]"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-48 items-center justify-center gap-3 text-sm text-[var(--muted)]">
              <RefreshCw size={18} className="animate-spin" />
              Loading users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex min-h-48 flex-col items-center justify-center text-center">
              <Users size={32} className="mb-3 text-[var(--muted)]" />
              <p className="font-medium text-[var(--text)]">No users found</p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Try another search or add a new user.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-[var(--background)]">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                    <th className="px-5 py-4">User</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Joined</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--border)]">
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="transition hover:bg-[var(--background)]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-500/10 font-semibold text-blue-600">
                            {user.fullName
                              .split(" ")
                              .map((part) => part[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[var(--text)]">
                              {user.fullName}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-xs text-[var(--muted)]">
                              <Mail size={12} />
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300">
                          {user.role === "Administrator" ? (
                            <ShieldCheck size={13} />
                          ) : (
                            <UserRound size={13} />
                          )}
                          {user.role}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                            user.isActive
                              ? "bg-green-500/10 text-green-700 dark:text-green-400"
                              : "bg-red-500/10 text-red-700 dark:text-red-400"
                          }`}
                        >
                          {user.isActive ? (
                            <CheckCircle2 size={13} />
                          ) : (
                            <XCircle size={13} />
                          )}
                          {user.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-[var(--muted)]">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditModal(user)}
                            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--text)] transition hover:bg-[var(--background)]"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            onClick={() => handleDeleteUser(user)}
                            disabled={deletingUserId === user.id}
                            className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-500/30 px-3 text-xs font-semibold text-red-600 transition hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400"
                          >
                            {deletingUserId === user.id ? (
                              <RefreshCw size={14} className="animate-spin" />
                            ) : (
                              <Trash2 size={14} />
                            )}
                            {deletingUserId === user.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-[var(--border)] px-5 py-4 text-xs text-[var(--muted)]">
            Showing {filteredUsers.length} of {users.length} users
          </div>
        </section>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <section className="my-auto w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border)] p-5">
              <div>
                <h2 className="text-lg font-bold text-[var(--text)]">
                  {editingUser ? "Edit User" : "Add New User"}
                </h2>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {editingUser
                    ? "Update account information and access."
                    : "Create a new StockFlow account."}
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--background)]"
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                  Full Name
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(event) =>
                    setForm({ ...form, fullName: event.target.value })
                  }
                  placeholder="Enter full name"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--text)] outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  disabled={!!editingUser}
                  value={form.email}
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                  placeholder="name@example.com"
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--text)] outline-none focus:border-blue-500 disabled:opacity-60"
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                    Temporary Password
                  </label>
                  <input
                    required
                    type="password"
                    minLength={8}
                    value={form.password}
                    onChange={(event) =>
                      setForm({ ...form, password: event.target.value })
                    }
                    placeholder="Enter a secure password"
                    className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--text)] outline-none focus:border-blue-500"
                  />
                  <p className="mt-1.5 text-xs text-[var(--muted)]">
                    Must meet your configured Identity password requirements.
                  </p>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-[var(--text)]">
                  Account Role
                </label>
                <select
                  value={form.role}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      role: event.target.value as UserForm["role"],
                    })
                  }
                  className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-sm text-[var(--text)] outline-none focus:border-blue-500"
                >
                  <option value="Staff">Staff</option>
                  <option value="Administrator">Administrator</option>
                </select>
              </div>

              {editingUser && (
                <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                  <div>
                    <p className="text-sm font-medium text-[var(--text)]">
                      Account Status
                    </p>
                    <p className="mt-1 text-xs text-[var(--muted)]">
                      Control whether this account is active.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsActive(!isActive)}
                    className={`rounded-full px-4 py-2 text-xs font-semibold ${
                      isActive
                        ? "bg-green-500/10 text-green-700 dark:text-green-400"
                        : "bg-red-500/10 text-red-700 dark:text-red-400"
                    }`}
                  >
                    {isActive ? "Active" : "Inactive"}
                  </button>
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-11 rounded-xl border border-[var(--border)] px-5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--background)]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && <RefreshCw size={15} className="animate-spin" />}
                  {saving
                    ? "Saving..."
                    : editingUser
                      ? "Save Changes"
                      : "Create User"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[var(--muted)]">{label}</p>
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/10 text-blue-600">
          {icon}
        </span>
      </div>
      <p className="mt-4 text-2xl font-bold text-[var(--text)]">{value}</p>
    </section>
  );
}
