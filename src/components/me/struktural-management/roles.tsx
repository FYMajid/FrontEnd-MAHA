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
import { StructuralRole } from "@/types/strukturalTypes";
import { RoleFormModal } from "./AddStrukturalModa";

const INITIAL_ROLES: StructuralRole[] = [
  {
    id: "r-1",
    name: "Staff Admin",
    memberCount: 0,
    permissions: ["Kelola Perkara & Tugas", "Kelola Dokumen & Validasi"],
  },
  {
    id: "r-2",
    name: "ADMIN",
    memberCount: 1,
    permissions: ["Akses Penuh Sistem", "Kelola Pengguna & Role"],
  },
];

export default function RoleTabPage() {
  const [roles, setRoles] = useState<StructuralRole[]>(INITIAL_ROLES);
  const [search, setSearch] = useState("");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<StructuralRole | null>(null);

  const handleSaveRole = (
    name: string,
    permissions: string[],
    id?: string
  ) => {
    if (id) {
      setRoles((prev) =>
        prev.map((r) => (r.id === id ? { ...r, name, permissions } : r))
      );
    } else {
      setRoles((prev) => [
        { id: `r-${Date.now()}`, name, memberCount: 0, permissions },
        ...prev,
      ]);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return roles
      .filter((r) => r.name.toLowerCase().includes(q))
      .sort((a, b) =>
        sortAsc ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      );
  }, [roles, search, sortAsc]);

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
            placeholder="Cari role"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm font-medium outline-none transition-all bg-white/80 dark:bg-black/25 border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 focus:border-[#5A7ACD] focus:ring-2 focus:ring-[#5A7ACD]/30"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingRole(null);
            setIsModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-lg text-sm font-bold bg-[#5A7ACD] hover:bg-[#FEB05D] text-white hover:text-[#2B2A2A] transition-all shadow-md hover:shadow-lg active:scale-95 whitespace-nowrap"
        >
          Tambah Role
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
                  onClick={() => setSortAsc((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide hover:text-[#5A7ACD]"
                >
                  <span>Nama</span>
                  <ArrowUpDown size={13} className="text-[#5A7ACD]" />
                </button>
              </th>
              <th className="py-3.5 px-3 text-xs font-extrabold tracking-wide">
                Jumlah Anggota
              </th>
              <th className="py-3.5 px-3 text-right text-xs font-extrabold tracking-wide">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody>
            {paginated.map((role) => (
              <tr
                key={role.id}
                onClick={() => {
                  setEditingRole(role);
                  setIsModalOpen(true);
                }}
                className="border-b border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 hover:bg-white dark:hover:bg-white/[0.04] cursor-pointer transition-colors"
              >
                <td className="py-4 px-3 text-sm font-semibold">{role.name}</td>
                <td className="py-4 px-3 text-sm font-semibold">
                  {role.memberCount}
                </td>
                <td className="py-4 px-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      aria-label="Sunting role"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingRole(role);
                        setIsModalOpen(true);
                      }}
                      className="p-2 rounded-lg text-slate-500 dark:text-white/60 hover:text-[#5A7ACD] hover:bg-[#5A7ACD]/10 transition-colors"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label="Hapus role"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Hapus role ${role.name}?`)) {
                          setRoles((prev) =>
                            prev.filter((item) => item.id !== role.id)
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
            <h3 className="text-base font-extrabold">Tidak ada role</h3>
            <button
              type="button"
              onClick={() => {
                setEditingRole(null);
                setIsModalOpen(true);
              }}
              className="mt-1.5 text-sm font-semibold text-slate-500 dark:text-white/60 hover:text-[#5A7ACD] dark:hover:text-[#FEB05D]"
            >
              Tambah Role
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

      <RoleFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingRole}
        onSave={handleSaveRole}
      />
    </div>
  );
}