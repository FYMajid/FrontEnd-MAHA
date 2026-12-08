"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  ArrowUpDown,
  Edit2,
  Trash2,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
} from "lucide-react";
import { StructuralUser } from "@/types/strukturalTypes";
import { UserFormModal } from "./AddStrukturalModa";

const INITIAL_USERS: StructuralUser[] = [
  {
    id: "u-1",
    firstName: "Aufa",
    lastName: "Hajran",
    email: "aufahajran@gmail.com",
    status: "Aktif",
    accountType: "ADMIN",
    roleId: "r-2",
  },
  {
    id: "u-2",
    firstName: "Fathi",
    lastName: "Yakan Majid",
    email: "fathiyakanmajid@gmail.com",
    status: "Aktif",
    accountType: "Advance",
    roleId: "r-1",
  },
];

const ROLE_OPTIONS = [
  { id: "r-1", name: "Staff Admin" },
  { id: "r-2", name: "ADMIN" },
];

type UserSortField = "name" | "status" | "email";

export default function UserTabPage() {
  const [users, setUsers] = useState<StructuralUser[]>(INITIAL_USERS);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<UserSortField>("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<StructuralUser | null>(null);

  const handleSort = (field: UserSortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleSaveUser = (data: Omit<StructuralUser, "id">, id?: string) => {
    if (id) {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...data, id } : u)));
    } else {
      setUsers((prev) => [{ ...data, id: `u-${Date.now()}` }, ...prev]);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return users
      .filter((u) => {
        const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
        return (
          fullName.includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.accountType.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const valA =
          sortField === "name"
            ? `${a.firstName} ${a.lastName}`
            : sortField === "status"
            ? a.status
            : a.email;
        const valB =
          sortField === "name"
            ? `${b.firstName} ${b.lastName}`
            : sortField === "status"
            ? b.status
            : b.email;
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      });
  }, [users, search, sortField, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="flex-1 flex flex-col space-y-5">
      {/* TOOLBAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative w-full sm:max-w-xs md:max-w-sm">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-white/40"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari pengguna"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm font-medium outline-none transition-all bg-white/80 dark:bg-black/25 border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 focus:border-[#5A7ACD] focus:ring-2 focus:ring-[#5A7ACD]/30"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingUser(null);
            setIsModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-lg text-sm font-bold bg-[#5A7ACD] hover:bg-[#FEB05D] text-white hover:text-[#2B2A2A] transition-all shadow-md hover:shadow-lg active:scale-95 whitespace-nowrap"
        >
          Undang pengguna
        </button>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10">
              <th className="py-3.5 px-3">
                <button
                  type="button"
                  onClick={() => handleSort("name")}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide hover:text-[#5A7ACD]"
                >
                  <span>Nama</span>
                  <ArrowUpDown
                    size={13}
                    className={
                      sortField === "name" ? "text-[#5A7ACD]" : "text-slate-400"
                    }
                  />
                </button>
              </th>
              <th className="py-3.5 px-3">
                <button
                  type="button"
                  onClick={() => handleSort("status")}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide hover:text-[#5A7ACD]"
                >
                  <span>Status</span>
                  <ArrowUpDown
                    size={13}
                    className={
                      sortField === "status"
                        ? "text-[#5A7ACD]"
                        : "text-slate-400"
                    }
                  />
                </button>
              </th>
              <th className="py-3.5 px-3">
                <button
                  type="button"
                  onClick={() => handleSort("email")}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide hover:text-[#5A7ACD]"
                >
                  <span>Email</span>
                  <ArrowUpDown
                    size={13}
                    className={
                      sortField === "email"
                        ? "text-[#5A7ACD]"
                        : "text-slate-400"
                    }
                  />
                </button>
              </th>
              <th className="py-3.5 px-3 text-xs font-extrabold tracking-wide">
                Tipe Akun
              </th>
              <th className="py-3.5 px-3 text-right text-xs font-extrabold tracking-wide">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody>
            {paginated.map((user) => (
              <tr
                key={user.id}
                onClick={() => {
                  setEditingUser(user);
                  setIsModalOpen(true);
                }}
                className="border-b border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 hover:bg-white dark:hover:bg-white/[0.04] cursor-pointer transition-colors"
              >
                <td className="py-4 px-3 text-sm font-semibold">
                  {user.firstName} {user.lastName}
                </td>
                <td className="py-4 px-3 text-sm">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      user.status === "Aktif"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-slate-400/20 text-slate-600 dark:text-white/60"
                    }`}
                  >
                    {user.status}
                  </span>
                </td>
                <td className="py-4 px-3 text-sm">{user.email}</td>
                <td className="py-4 px-3 text-sm font-extrabold">
                  {user.accountType}
                </td>
                <td className="py-4 px-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      aria-label="Sunting pengguna"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingUser(user);
                        setIsModalOpen(true);
                      }}
                      className="p-2 rounded-lg text-slate-500 dark:text-white/60 hover:text-[#5A7ACD] hover:bg-[#5A7ACD]/10 transition-colors"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label="Hapus pengguna"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (
                          window.confirm(
                            `Hapus pengguna ${user.firstName} ${user.lastName}?`
                          )
                        ) {
                          setUsers((prev) =>
                            prev.filter((item) => item.id !== user.id)
                          );
                        }
                      }}
                      className="p-2 rounded-lg text-slate-500 dark:text-white/60 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {paginated.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center border-b border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 bg-white/30 dark:bg-black/15">
            <h3 className="text-base font-extrabold">Tidak ada pengguna</h3>
            <button
              type="button"
              onClick={() => {
                setEditingUser(null);
                setIsModalOpen(true);
              }}
              className="mt-1.5 text-sm font-semibold text-slate-500 dark:text-white/60 hover:text-[#5A7ACD] dark:hover:text-[#FEB05D]"
            >
              Undang pengguna
            </button>
          </div>
        )}
      </div>

      {/* PAGINATION */}
      {paginated.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 mt-auto">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(1)}
              className="p-2 rounded-lg text-slate-500 dark:text-white/50 hover:text-[#5A7ACD] disabled:opacity-35 disabled:pointer-events-none"
            >
              <ChevronsLeft size={16} />
            </button>
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="p-2 rounded-lg text-slate-500 dark:text-white/50 hover:text-[#5A7ACD] disabled:opacity-35 disabled:pointer-events-none"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`w-9 h-9 rounded-lg text-xs font-extrabold transition-all ${
                  p === page
                    ? "border-2 border-[#5A7ACD] bg-[#5A7ACD]/15 text-[#5A7ACD]"
                    : "text-slate-600 dark:text-white/70 hover:bg-white/60 dark:hover:bg-white/10"
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="p-2 rounded-lg text-slate-500 dark:text-white/50 hover:text-[#5A7ACD] disabled:opacity-35 disabled:pointer-events-none"
            >
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage(totalPages)}
              className="p-2 rounded-lg text-slate-500 dark:text-white/50 hover:text-[#5A7ACD] disabled:opacity-35 disabled:pointer-events-none"
            >
              <ChevronsRight size={16} />
            </button>
          </div>

          <select
            aria-label="Baris per halaman"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="px-3.5 py-2 rounded-lg text-xs font-bold outline-none cursor-pointer bg-white/80 dark:bg-black/25 border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
      )}

      <UserFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingUser}
        availableRoles={ROLE_OPTIONS}
        onSave={handleSaveUser}
      />
    </div>
  );
}