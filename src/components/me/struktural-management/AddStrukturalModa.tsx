"use client";

import React, { useEffect, useState } from "react";
import {
  UserCog,
  UserPlus,
  Shield,
  Briefcase,
  Users,
  CheckCircle2,
  ChevronUp,
  ChevronDown,
  XCircle,
} from "lucide-react";
import {
  AccountType,
  StructuralApprover,
  StructuralGroup,
  StructuralPosition,
  StructuralRole,
  StructuralUser,
  UserStatus,
} from "@/types/strukturalTypes";

interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  icon: React.ElementType;
  maxWidthClass?: string;
  children: React.ReactNode;
}

const ModalShell: React.FC<BaseModalProps> = ({
  isOpen,
  onClose,
  title,
  icon: Icon,
  maxWidthClass = "max-w-xl",
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} rounded-2xl border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 bg-[#F5F2F2] dark:bg-[#2B2A2A] text-[#2B2A2A] dark:text-[#F5F2F2] shadow-2xl p-6 md:p-8 max-h-[90dvh] overflow-y-auto custom-scrollbar`}
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-[#5A7ACD]/15 text-[#5A7ACD]">
            <Icon size={22} />
          </div>
          <h2 className="text-xl font-black tracking-tight text-[#5A7ACD]">
            {title}
          </h2>
        </div>
        {children}
      </div>
    </div>
  );
};

const ModalFooter: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="grid grid-cols-2 gap-4 pt-2">
    <button
      type="button"
      onClick={onClose}
      className="w-full py-3 rounded-xl border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/25 text-sm font-extrabold hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
    >
      Batal
    </button>
    <button
      type="submit"
      className="w-full py-3 rounded-xl text-sm font-extrabold bg-[#5A7ACD] hover:bg-[#FEB05D] text-white hover:text-[#2B2A2A] transition-all shadow-md hover:shadow-lg active:scale-95"
    >
      Konfirmasi
    </button>
  </div>
);

// 1. MODAL PENGGUNA (UNDANG & SUNTING)
interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: StructuralUser | null;
  availableRoles: { id: string; name: string }[];
  onSave: (data: Omit<StructuralUser, "id">, id?: string) => void;
}

export const UserFormModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  initialData,
  availableRoles,
  onSave,
}) => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<UserStatus>("Aktif");
  const [accountType, setAccountType] = useState<AccountType>("Advance");
  const [roleId, setRoleId] = useState("");
  const [showMore, setShowMore] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setFirstName(initialData.firstName);
      setLastName(initialData.lastName);
      setEmail(initialData.email);
      setStatus(initialData.status);
      setAccountType(initialData.accountType);
      setRoleId(initialData.roleId || "");
    } else {
      setFirstName("");
      setLastName("");
      setEmail("");
      setStatus("Aktif");
      setAccountType("Advance");
      setRoleId(availableRoles[0]?.id || "");
    }
    setShowMore(true);
  }, [isOpen, initialData, availableRoles]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !email.trim()) return;
    onSave(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        status,
        accountType,
        roleId: roleId || undefined,
      },
      initialData?.id
    );
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Sunting Pengguna" : "Undang Pengguna"}
      icon={initialData ? UserCog : UserPlus}
      maxWidthClass="max-w-4xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5 focus-within:border-[#5A7ACD]">
            <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
              Nama depan
            </label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Masukkan nama depan"
              className="w-full bg-transparent text-sm font-bold outline-none mt-0.5"
            />
          </div>

          <div className="rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5 focus-within:border-[#5A7ACD]">
            <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
              Nama belakang
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Masukkan nama belakang"
              className="w-full bg-transparent text-sm font-bold outline-none mt-0.5"
            />
          </div>

          <div className="rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5 focus-within:border-[#5A7ACD]">
            <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@domain.com"
              className="w-full bg-transparent text-sm font-bold outline-none mt-0.5"
            />
          </div>

          {!initialData && (
            <div className="rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5 focus-within:border-[#5A7ACD]">
              <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
                Tipe Akun
              </label>
              <select
                value={accountType}
                onChange={(e) => setAccountType(e.target.value as AccountType)}
                className="w-full bg-transparent text-sm font-bold outline-none mt-0.5 cursor-pointer"
              >
                <option value="ADMIN" className="text-black">
                  ADMIN
                </option>
                <option value="Advance" className="text-black">
                  Advance
                </option>
                <option value="Basic" className="text-black">
                  Basic
                </option>
              </select>
            </div>
          )}
        </div>

        {/* ACCORDION LEBIH SEDIKIT / LEBIH BANYAK */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowMore((prev) => !prev)}
            className="w-full flex items-center justify-between pb-2.5 border-b border-[#5A7ACD] text-sm font-bold text-[#5A7ACD]"
          >
            <span>{showMore ? "Lebih Sedikit" : "Lebih Banyak"}</span>
            {showMore ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>

          {showMore && (
            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex-1 rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5 focus-within:border-[#5A7ACD]">
                  <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
                    Ganti role
                  </label>
                  <select
                    value={roleId}
                    onChange={(e) => setRoleId(e.target.value)}
                    className="w-full bg-transparent text-sm font-bold outline-none mt-0.5 cursor-pointer"
                  >
                    <option value="" className="text-black">
                      -- Pilih Role --
                    </option>
                    {availableRoles.map((r) => (
                      <option key={r.id} value={r.id} className="text-black">
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                {roleId && (
                  <button
                    type="button"
                    onClick={() => setRoleId("")}
                    aria-label="Hapus role pengguna"
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-full transition-colors"
                  >
                    <XCircle size={22} />
                  </button>
                )}
              </div>

              {initialData && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5">
                    <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
                      Tipe Akun
                    </label>
                    <select
                      value={accountType}
                      onChange={(e) =>
                        setAccountType(e.target.value as AccountType)
                      }
                      className="w-full bg-transparent text-sm font-bold outline-none mt-0.5 cursor-pointer"
                    >
                      <option value="ADMIN" className="text-black">
                        ADMIN
                      </option>
                      <option value="Advance" className="text-black">
                        Advance
                      </option>
                      <option value="Basic" className="text-black">
                        Basic
                      </option>
                    </select>
                  </div>

                  <div className="rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5">
                    <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
                      Status Akun
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as UserStatus)}
                      className="w-full bg-transparent text-sm font-bold outline-none mt-0.5 cursor-pointer"
                    >
                      <option value="Aktif" className="text-black">
                        Aktif
                      </option>
                      <option value="Nonaktif" className="text-black">
                        Nonaktif
                      </option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <ModalFooter onClose={onClose} />
      </form>
    </ModalShell>
  );
};

// 2. MODAL ROLE (TAMBAH & SUNTING)
const AVAILABLE_PERMISSIONS = [
  "Akses Penuh Sistem",
  "Kelola Pengguna & Role",
  "Kelola Perkara & Tugas",
  "Kelola Dokumen & Validasi",
  "Kelola Cost Jurnal",
  "Kelola Transaksi & Keuangan",
];

interface RoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: StructuralRole | null;
  onSave: (name: string, permissions: string[], id?: string) => void;
}

export const RoleFormModal: React.FC<RoleModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onSave,
}) => {
  const [name, setName] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setName(initialData?.name || "");
    setPermissions(initialData?.permissions || ["Kelola Perkara & Tugas"]);
  }, [isOpen, initialData]);

  const togglePerm = (perm: string) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim(), permissions, initialData?.id);
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Sunting Role" : "Tambah Role"}
      icon={Shield}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5 focus-within:border-[#5A7ACD]">
          <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
            Nama Role
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Senior Partner / Paralegal"
            className="w-full bg-transparent text-sm font-bold outline-none mt-0.5"
          />
        </div>

        <div>
          <span className="block text-xs font-black uppercase tracking-wider text-slate-400 dark:text-white/50 mb-2">
            Hak Akses / Kewenangan
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {AVAILABLE_PERMISSIONS.map((perm) => {
              const checked = permissions.includes(perm);
              return (
                <label
                  key={perm}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    checked
                      ? "border-[#5A7ACD] bg-[#5A7ACD]/10 text-[#5A7ACD]"
                      : "border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 bg-white/40 dark:bg-black/15"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePerm(perm)}
                    className="accent-[#5A7ACD]"
                  />
                  <span>{perm}</span>
                </label>
              );
            })}
          </div>
        </div>

        <ModalFooter onClose={onClose} />
      </form>
    </ModalShell>
  );
};

// 3. MODAL JABATAN (TAMBAH & SUNTING)
interface PositionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: StructuralPosition | null;
  memberOptions: { id: string; name: string; email: string }[];
  onSave: (name: string, members: string[], id?: string) => void;
}

export const PositionFormModal: React.FC<PositionModalProps> = ({
  isOpen,
  onClose,
  initialData,
  memberOptions,
  onSave,
}) => {
  const [name, setName] = useState("");
  const [members, setMembers] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setName(initialData?.name || "");
    setMembers(initialData?.members || []);
  }, [isOpen, initialData]);

  const toggleMember = (memberName: string) => {
    setMembers((prev) =>
      prev.includes(memberName)
        ? prev.filter((m) => m !== memberName)
        : [...prev, memberName]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim(), members, initialData?.id);
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Sunting Jabatan" : "Tambah Jabatan"}
      icon={Briefcase}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5 focus-within:border-[#5A7ACD]">
          <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
            Nama Jabatan Perusahaan
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Senior Associate"
            className="w-full bg-transparent text-sm font-bold outline-none mt-0.5"
          />
        </div>

        <div>
          <span className="block text-xs font-black uppercase tracking-wider text-slate-400 dark:text-white/50 mb-2">
            Pilih Anggota Jabatan
          </span>
          <div className="space-y-2 max-h-44 overflow-y-auto custom-scrollbar">
            {memberOptions.map((m) => {
              const checked = members.includes(m.name);
              return (
                <label
                  key={m.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 bg-white/40 dark:bg-black/15 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-bold">{m.name}</p>
                    <p className="text-xs text-slate-400">{m.email}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleMember(m.name)}
                    className="accent-[#5A7ACD] w-4 h-4"
                  />
                </label>
              );
            })}
          </div>
        </div>

        <ModalFooter onClose={onClose} />
      </form>
    </ModalShell>
  );
};

// 4. MODAL KELOMPOK (TAMBAH & SUNTING)
interface GroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: StructuralGroup | null;
  memberOptions: { id: string; name: string; email: string }[];
  onSave: (name: string, memberIds: string[], id?: string) => void;
}

export const GroupFormModal: React.FC<GroupModalProps> = ({
  isOpen,
  onClose,
  initialData,
  memberOptions,
  onSave,
}) => {
  const [name, setName] = useState("");
  const [memberIds, setMemberIds] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setName(initialData?.name || "");
    setMemberIds(initialData?.memberIds || []);
  }, [isOpen, initialData]);

  const toggleId = (id: string) => {
    setMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim(), memberIds, initialData?.id);
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Sunting Kelompok" : "Tambah Kelompok"}
      icon={Users}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5 focus-within:border-[#5A7ACD]">
          <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
            Nama Kelompok Perusahaan
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Tim Litigasi / Group 1"
            className="w-full bg-transparent text-sm font-bold outline-none mt-0.5"
          />
        </div>

        <div>
          <span className="block text-xs font-black uppercase tracking-wider text-slate-400 dark:text-white/50 mb-2">
            Anggota Kelompok ({memberIds.length} dipilih)
          </span>
          <div className="space-y-2 max-h-44 overflow-y-auto custom-scrollbar">
            {memberOptions.map((m) => {
              const checked = memberIds.includes(m.id);
              return (
                <label
                  key={m.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 bg-white/40 dark:bg-black/15 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-bold">{m.name}</p>
                    <p className="text-xs text-slate-400">{m.email}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleId(m.id)}
                    className="accent-[#5A7ACD] w-4 h-4"
                  />
                </label>
              );
            })}
          </div>
        </div>

        <ModalFooter onClose={onClose} />
      </form>
    </ModalShell>
  );
};

// 5. MODAL PEMBERI PERSETUJUAN (TAMBAH & SUNTING)
interface ApproverModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: StructuralApprover | null;
  userOptions: { id: string; name: string; email: string }[];
  roleOptions: string[];
  onSave: (
    data: { userId: string; userName: string; roleName: string },
    id?: string
  ) => void;
}

export const ApproverFormModal: React.FC<ApproverModalProps> = ({
  isOpen,
  onClose,
  initialData,
  userOptions,
  roleOptions,
  onSave,
}) => {
  const [userId, setUserId] = useState("");
  const [roleName, setRoleName] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setUserId(initialData?.userId || userOptions[0]?.id || "");
    setRoleName(initialData?.roleName || roleOptions[0] || "ADMIN");
  }, [isOpen, initialData, userOptions, roleOptions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = userOptions.find((u) => u.id === userId);
    if (!chosen) return;
    onSave(
      {
        userId: chosen.id,
        userName: chosen.name,
        roleName,
      },
      initialData?.id
    );
    onClose();
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={
        initialData
          ? "Sunting Pemberi Persetujuan"
          : "Tambah Pemberi Persetujuan"
      }
      icon={CheckCircle2}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5 focus-within:border-[#5A7ACD]">
          <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
            Pilih Pengguna Pemberi Persetujuan
          </label>
          <select
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="w-full bg-transparent text-sm font-bold outline-none mt-0.5 cursor-pointer"
          >
            {userOptions.map((u) => (
              <option key={u.id} value={u.id} className="text-black">
                {u.name} ({u.email})
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 bg-white/60 dark:bg-black/20 px-4 py-2.5 focus-within:border-[#5A7ACD]">
          <label className="block text-[11px] font-bold text-slate-400 dark:text-white/50">
            Role Persetujuan
          </label>
          <select
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
            className="w-full bg-transparent text-sm font-bold outline-none mt-0.5 cursor-pointer"
          >
            {roleOptions.map((r) => (
              <option key={r} value={r} className="text-black">
                {r}
              </option>
            ))}
          </select>
        </div>

        <ModalFooter onClose={onClose} />
      </form>
    </ModalShell>
  );
};