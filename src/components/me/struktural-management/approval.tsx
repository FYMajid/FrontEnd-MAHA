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
import { StructuralApprover } from "@/types/strukturalTypes";
import { ApproverFormModal } from "./AddStrukturalModa";

const USER_OPTIONS = [
  { id: "u-1", name: "Aufa Hajran", email: "aufahajran@gmail.com" },
  { id: "u-2", name: "Fathi Yakan Majid", email: "fathiyakanmajid@gmail.com" },
];

const ROLE_OPTIONS = ["ADMIN", "Staff Admin"];

type ApproverSortField = "userName" | "roleName";

export default function ApprovelTabPage() {
  const [approvers, setApprovers] = useState<StructuralApprover[]>([]);
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<ApproverSortField>("userName");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApprover, setEditingApprover] =
    useState<StructuralApprover | null>(null);

  const handleSort = (field: ApproverSortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleSaveApprover = (
    data: { userId: string; userName: string; roleName: string },
    id?: string
  ) => {
    if (id) {
      setApprovers((prev) =>
        prev.map((a) => (a.id === id ? { ...data, id } : a))
      );
    } else {
      setApprovers((prev) => [{ ...data, id: `a-${Date.now()}` }, ...prev]);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return approvers
      .filter(
        (a) =>
          a.userName.toLowerCase().includes(q) ||
          a.roleName.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const valA = a[sortField];
        const valB = b[sortField];
        return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
      });
  }, [approvers, search, sortField, sortAsc]);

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
            placeholder="Cari pemberi persetujuan"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg text-sm font-medium outline-none transition-all bg-white/80 dark:bg-black/25 border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 focus:border-[#5A7ACD] focus:ring-2 focus:ring-[#5A7ACD]/30"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingApprover(null);
            setIsModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-lg text-sm font-bold bg-[#5A7ACD] hover:bg-[#FEB05D] text-white hover:text-[#2B2A2A] transition-all shadow-md hover:shadow-lg active:scale-95 whitespace-nowrap"
        >
          Tambah Pemberi Persetujuan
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
                  onClick={() => handleSort("userName")}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide hover:text-[#5A7ACD]"
                >
                  <span>Pemberi Persetujuan Perusahaan</span>
                  <ArrowUpDown
                    size={13}
                    className={
                      sortField === "userName"
                        ? "text-[#5A7ACD]"
                        : "text-slate-400"
                    }
                  />
                </button>
              </th>
              <th className="py-3.5 px-3">
                <button
                  type="button"
                  onClick={() => handleSort("roleName")}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide hover:text-[#5A7ACD]"
                >
                  <span>Role</span>
                  <ArrowUpDown
                    size={13}
                    className={
                      sortField === "roleName"
                        ? "text-[#5A7ACD]"
                        : "text-slate-400"
                    }
                  />
                </button>
              </th>
              <th className="py-3.5 px-3 text-right text-xs font-extrabold tracking-wide">
                Aksi
              </th>
            </tr>
          </thead>

          <tbody>
            {paginated.map((approver) => (
              <tr
                key={approver.id}
                onClick={() => {
                  setEditingApprover(approver);
                  setIsModalOpen(true);
                }}
                className="border-b border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 hover:bg-white dark:hover:bg-white/[0.04] cursor-pointer transition-colors"
              >
                <td className="py-4 px-3 text-sm font-semibold">
                  {approver.userName}
                </td>
                <td className="py-4 px-3 text-sm font-extrabold">
                  {approver.roleName}
                </td>
                <td className="py-4 px-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      aria-label="Sunting pemberi persetujuan"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingApprover(approver);
                        setIsModalOpen(true);
                      }}
                      className="p-2 rounded-lg text-slate-500 dark:text-white/60 hover:text-[#5A7ACD] hover:bg-[#5A7ACD]/10 transition-colors"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label="Hapus pemberi persetujuan"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (
                          window.confirm(
                            `Hapus ${approver.userName} dari pemberi persetujuan?`
                          )
                        ) {
                          setApprovers((prev) =>
                            prev.filter((item) => item.id !== approver.id)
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
            {/* Ilustrasi Empty State */}
            <div className="w-28 mb-5 space-y-2 select-none" aria-hidden="true">
              <div className="grid grid-cols-3 gap-1.5 p-2 rounded-md bg-slate-200/90 dark:bg-white/85 shadow-sm">
                <div className="h-6 rounded bg-slate-300/80 flex flex-col justify-end p-1">
                  <div className="h-1 w-full rounded bg-[#5A7ACD]" />
                </div>
                <div className="h-6 rounded bg-slate-300/80 flex flex-col justify-end p-1">
                  <div className="h-1 w-full rounded bg-[#5A7ACD]" />
                </div>
                <div className="h-6 rounded bg-slate-300/80 p-1 space-y-1">
                  <div className="h-1 w-4/5 rounded bg-slate-400" />
                  <div className="h-1 w-3/5 rounded bg-slate-400" />
                </div>
              </div>
              <div className="grid grid-cols-12 gap-1.5">
                <div className="col-span-7 p-2 rounded-md bg-slate-200/90 dark:bg-white/85 space-y-1.5 shadow-sm">
                  <div className="w-3 h-2.5 rounded-sm bg-[#5A7ACD]" />
                  <div className="h-1 w-full rounded bg-slate-300" />
                  <div className="h-1 w-4/5 rounded bg-slate-300" />
                  <div className="h-1 w-3/5 rounded bg-slate-300" />
                </div>
                <div className="col-span-5 p-2 rounded-md bg-slate-200/90 dark:bg-white/85 flex items-center justify-center shadow-sm">
                  <div className="w-8 h-8 rounded-full border-4 border-[#5A7ACD] border-t-slate-400" />
                </div>
              </div>
            </div>

            <h3 className="text-base font-extrabold">
              Tidak ada pemberi persetujuan
            </h3>
            <button
              type="button"
              onClick={() => {
                setEditingApprover(null);
                setIsModalOpen(true);
              }}
              className="mt-1.5 text-sm font-semibold text-slate-500 dark:text-white/60 hover:text-[#5A7ACD] dark:hover:text-[#FEB05D]"
            >
              Tambah Pemberi Persetujuan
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

      <ApproverFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingApprover}
        userOptions={USER_OPTIONS}
        roleOptions={ROLE_OPTIONS}
        onSave={handleSaveApprover}
      />
    </div>
  );
}