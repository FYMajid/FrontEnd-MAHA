"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Calendar, Landmark, Plus, TrendingDown, X } from "lucide-react";
import { DepositRecord } from "@/services/transactions";

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: DepositFormData) => Promise<void>;
  modalType: "ADD" | "REFUND";
  contacts: { id: string; name: string }[];
  matters: { id: string; caseArea: string; caseType: string; clientId: string }[];
  editingDeposit?: DepositRecord | null;
  isSaving?: boolean;
}

interface DepositFormData {
  action: "ADD" | "REFUND";
  clientId: string;
  matterId: string | null;
  transactionDate: string;
  amount: number;
  paymentMethod: string;
  referenceNo: string;
  description: string;
}

const initialFormState: DepositFormData = {
  action: "ADD",
  clientId: "",
  matterId: null,
  transactionDate: new Date().toISOString().split("T")[0],
  amount: 0,
  paymentMethod: "",
  referenceNo: "",
  description: "",
};

export default function DepositModal({
  isOpen,
  onClose,
  onSave,
  modalType,
  contacts,
  matters,
  editingDeposit,
  isSaving = false,
}: DepositModalProps) {
  const dialogId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState<DepositFormData>(initialFormState);

  useEffect(() => {
    if (!isOpen) return;

    if (editingDeposit) {
      setForm({
        action: modalType,
        clientId: editingDeposit.clientId,
        matterId: editingDeposit.matterId || null,
        transactionDate: editingDeposit.lastTransactionDate.split("T")[0],
        amount: editingDeposit.amount,
        paymentMethod: editingDeposit.paymentMethod || "",
        referenceNo: editingDeposit.referenceNo || "",
        description: editingDeposit.description || "",
      });
    } else {
      setForm({
        ...initialFormState,
        action: modalType,
        transactionDate: new Date().toISOString().split("T")[0],
      });
    }
  }, [isOpen, editingDeposit, modalType]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handlePanelKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !panelRef.current) return;

    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable || focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await onSave(form);
  };

  const filteredMatters = matters.filter((m) => m.clientId === form.clientId);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${dialogId}-title`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A2A]/80 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        onKeyDown={handlePanelKeyDown}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-[3rem] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 bg-[#F5F2F2] dark:bg-[#2B2A2A] text-[#2B2A2A] dark:text-[#F5F2F2] shadow-2xl overflow-hidden animate-in zoom-in duration-300"
      >
        <div className="p-8 border-b border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 flex justify-between items-center shrink-0 bg-white dark:bg-[#333232]">
          <div className="flex items-center gap-4">
            <div className="bg-[#5A7ACD] p-3 rounded-2xl text-white shadow-lg shadow-[#5A7ACD]/20">
              {modalType === "ADD" ? <Plus size={24} /> : <TrendingDown size={24} />}
            </div>
            <div>
              <h2
                id={`${dialogId}-title`}
                className="text-2xl font-black uppercase tracking-tighter leading-tight"
              >
                {modalType === "ADD" ? "Tambah" : "Pengembalian"} Deposit
              </h2>
              <p className="text-[10px] font-black opacity-40 uppercase tracking-widest mt-1">
                Sistem Keuangan Perkara MAHA
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-[#2B2A2A]/5 dark:hover:bg-[#F5F2F2]/5 rounded-full transition-all"
            aria-label="Tutup modal"
          >
            <X size={28} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-10 space-y-4">
          <div className="relative">
            <select
              id={`${dialogId}-client`}
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value, matterId: null })}
              className="w-full bg-white dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-xl p-4 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD]"
              required
            >
              <option value="" disabled hidden>
                Klien
              </option>
              {contacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" size={16} aria-hidden="true" />
          </div>

          <div className="relative">
            <select
              id={`${dialogId}-matter`}
              value={form.matterId || ""}
              onChange={(e) => setForm({ ...form, matterId: e.target.value || null })}
              disabled={!form.clientId}
              className="w-full bg-white dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-xl p-4 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD] disabled:opacity-50"
            >
              <option value="" disabled hidden>
                Perkara
              </option>
              {filteredMatters.map((matter) => (
                <option key={matter.id} value={matter.id}>
                  {matter.caseArea} - {matter.caseType}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" size={16} aria-hidden="true" />
          </div>

          <div className="relative">
            <input
              type="date"
              id={`${dialogId}-date`}
              value={form.transactionDate}
              onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
              className="w-full bg-white dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-xl p-4 text-sm font-bold outline-none focus:border-[#5A7ACD] appearance-none"
              style={{ color: form.transactionDate ? "inherit" : "transparent" }}
              required
            />
            {!form.transactionDate && (
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold pointer-events-none opacity-70">
                Tanggal
              </span>
            )}
            <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" size={16} aria-hidden="true" />
          </div>

          <div className="relative">
            <select
              id={`${dialogId}-receipt-proof`}
              value={form.paymentMethod}
              onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              className="w-full bg-white dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-xl p-4 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD]"
            >
              <option value="" disabled hidden>
                Bukti Penerimaan
              </option>
              <option value="Kuitansi">Kuitansi</option>
              <option value="Invoice">Invoice</option>
              <option value="Nota">Nota</option>
              <option value="Lainnya">Lainnya</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" size={16} aria-hidden="true" />
          </div>

          <div className="relative">
            <select
              id={`${dialogId}-payment-method`}
              value={form.paymentMethod}
              onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              className="w-full bg-white dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-xl p-4 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD]"
            >
              <option value="" disabled hidden>
                Metode Penerimaan
              </option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cash">Cash</option>
              <option value="Check">Check</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" size={16} aria-hidden="true" />
          </div>

          <div className="relative">
            <select
              id={`${dialogId}-destination-bank`}
              value={form.paymentMethod}
              onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              className="w-full bg-white dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-xl p-4 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD]"
            >
              <option value="" disabled hidden>
                Rekening Bank Tujuan
              </option>
              <option value="BCA">BCA</option>
              <option value="Mandiri">Mandiri</option>
              <option value="BNI">BNI</option>
              <option value="BRI">BRI</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" size={16} aria-hidden="true" />
          </div>

          <div className="relative">
            <input
              type="number"
              id={`${dialogId}-amount`}
              placeholder="Jumlah"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })}
              className="w-full bg-white dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-xl p-4 text-sm font-bold outline-none focus:border-[#5A7ACD]"
              required
              min="0"
              step="0.01"
            />
          </div>

          {modalType === "REFUND" && (
            <div className="pt-4 mt-2">
              <h3 className="text-[#5A7ACD] font-bold text-sm mb-3">Saldo Deposit</h3>
              <div className="w-full bg-[#2B2A2A]/5 dark:bg-[#333232] rounded-xl p-4 text-sm font-bold text-[#2B2A2A] dark:text-[#F5F2F2]">
                Saldo : Rp 0,00
              </div>
            </div>
          )}

          <div className="pt-4 shrink-0 bg-white dark:bg-[#333232] flex justify-end items-center gap-6 border-t border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 -mx-10 mb-10 px-10">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="text-sm font-bold opacity-80 hover:opacity-100 transition-all px-4 py-2 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-8 py-3 bg-[#5A7ACD] hover:bg-[#FEB05D] disabled:opacity-50 text-[#F5F2F2] hover:text-[#2B2A2A] font-bold rounded-xl transition-all text-sm shadow-xl shadow-[#5A7ACD]/20 active:scale-95"
            >
              {isSaving ? "Processing..." : "Konfirmasi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}