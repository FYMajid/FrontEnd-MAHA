"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Building2, FileCheck, X, CheckCircle, Clock, User } from "lucide-react";
import { PaymentProofRecord, InvoiceRecord } from "@/services/transactions";

interface PaymentProofModalProps {
  isModalOpen: boolean;
  onClose: () => void;
  onSave: (data: PaymentProofFormData) => Promise<void>;
  invoices: InvoiceRecord[];
  editingProof?: PaymentProofRecord | null;
  isSaving?: boolean;
}

interface PaymentProofFormData {
  invoiceId: string;
  paymentDate: string;
  amountPaid: number;
  paymentMethod: string;
  notes: string;
  senderName: string;
  bankTarget: string;
  paymentPurpose: string;
  digitalSignature: string;
  digitalStamp: string;
  signedBy: string;
  signedAs: string;
}

const initialFormState: PaymentProofFormData = {
  invoiceId: "",
  paymentDate: new Date().toISOString().split("T")[0],
  amountPaid: 0,
  paymentMethod: "",
  notes: "",
  senderName: "",
  bankTarget: "",
  paymentPurpose: "",
  digitalSignature: "",
  digitalStamp: "",
  signedBy: "",
  signedAs: "",
};

export default function PaymentProofModal({
  isModalOpen,
  onClose,
  onSave,
  invoices,
  editingProof,
  isSaving = false,
}: PaymentProofModalProps) {
  const dialogId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState<PaymentProofFormData>(initialFormState);

  useEffect(() => {
    if (!isModalOpen) return;

    if (editingProof) {
      setForm({
        invoiceId: editingProof.invoiceId,
        paymentDate: editingProof.paymentDate.split("T")[0],
        amountPaid: editingProof.amountPaid,
        paymentMethod: editingProof.paymentMethod || "",
        notes: editingProof.notes || "",
        senderName: editingProof.referenceNo || "",
        bankTarget: "",
        paymentPurpose: "",
        digitalSignature: "",
        digitalStamp: "",
        signedBy: "",
        signedAs: "",
      });
    } else {
      setForm({
        ...initialFormState,
        invoiceId: invoices[0]?.id || "",
        paymentDate: new Date().toISOString().split("T")[0],
      });
    }
  }, [isModalOpen, editingProof, invoices]);

  useEffect(() => {
    if (!isModalOpen) return;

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
  }, [isModalOpen, onClose]);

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

  const selectedInvoice = invoices.find((inv) => inv.id === form.invoiceId);

  if (!isModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${dialogId}-title`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A2A]/80 backdrop-blur-md animate-in fade-in duration-300"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        onKeyDown={handlePanelKeyDown}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl max-h-[92vh] flex flex-col rounded-[3rem] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 bg-[#F5F2F2] dark:bg-[#2B2A2A] shadow-2xl overflow-hidden animate-in zoom-in duration-300"
      >
        <div className="p-8 border-b border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 flex items-center justify-between bg-white dark:bg-[#333232]">
          <div className="flex items-center gap-4">
            <div className="bg-[#5A7ACD] p-3 rounded-2xl text-white shadow-lg shadow-[#5A7ACD]/20">
              <FileCheck size={24} aria-hidden="true" />
            </div>
            <div>
              <h2
                id={`${dialogId}-title`}
                className="text-[#2B2A2A] dark:text-[#F5F2F2] text-2xl font-black uppercase tracking-tighter leading-tight"
              >
                {editingProof ? "Edit" : "Add"} Payment Proof
              </h2>
              <p className="text-[10px] font-black opacity-40 uppercase tracking-widest mt-1 text-[#2B2A2A] dark:text-[#F5F2F2]">
                Konfirmasi Transaksi Perkara
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 hover:bg-[#2B2A2A]/5 dark:hover:bg-[#F5F2F2]/5 rounded-full transition-all text-[#2B2A2A] dark:text-[#F5F2F2]"
            aria-label="Tutup modal"
          >
            <X size={28} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto no-scrollbar p-6 md:p-8 lg:p-10">
          <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
            <div className="bg-transparent rounded-2xl flex flex-col pt-0">
              <div className="flex items-center gap-3 mb-6">
                <FileCheck className="text-[#5A7ACD]" size={20} aria-hidden="true" />
                <h3 className="text-[#5A7ACD] font-bold text-lg">Tambah Kwitansi</h3>
              </div>

              <div className="space-y-4 text-[#2B2A2A] dark:text-[#F5F2F2]">
                <div>
                  <label htmlFor={`${dialogId}-sender`} className="sr-only">Pengirim</label>
                  <input
                    id={`${dialogId}-sender`}
                    type="text"
                    placeholder="Pengirim"
                    value={form.senderName}
                    onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                    className="w-full bg-transparent border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 rounded-lg px-4 py-2.5 text-[13px] font-medium outline-none focus:border-[#5A7ACD] transition-all"
                  />
                </div>

                <hr className="border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 my-2" />

                <div>
                  <label htmlFor={`${dialogId}-amount`} className="sr-only">Nilai Pembayaran</label>
                  <input
                    id={`${dialogId}-amount`}
                    type="number"
                    placeholder="Nilai Pembayaran"
                    value={form.amountPaid}
                    onChange={(e) => setForm({ ...form, amountPaid: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-transparent border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 rounded-lg px-4 py-2.5 text-[13px] font-medium outline-none focus:border-[#5A7ACD] transition-all"
                    required
                    min="0"
                    step="0.01"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <label htmlFor={`${dialogId}-payment-method`} className="sr-only">Metode Penerimaan</label>
                    <select
                      id={`${dialogId}-payment-method`}
                      value={form.paymentMethod}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                      className="w-full bg-transparent border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 rounded-lg px-4 py-2.5 text-[13px] font-medium outline-none appearance-none focus:border-[#5A7ACD] transition-all"
                    >
                      <option value="">Metode Penerimaan</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cash">Cash</option>
                      <option value="Check">Check</option>
                      <option value="E-Wallet">E-Wallet</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" size={16} aria-hidden="true" />
                  </div>
                  <div className="relative">
                    <label htmlFor={`${dialogId}-bank-target`} className="sr-only">Rekening Bank Tujuan</label>
                    <select
                      id={`${dialogId}-bank-target`}
                      value={form.bankTarget}
                      onChange={(e) => setForm({ ...form, bankTarget: e.target.value })}
                      className="w-full bg-transparent border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 rounded-lg px-4 py-2.5 text-[13px] font-medium outline-none appearance-none focus:border-[#5A7ACD] transition-all"
                    >
                      <option value="">Rekening Bank Tujuan</option>
                      <option value="BCA-1234567890">BCA - 1234567890</option>
                      <option value="BRI-9876543210">BRI - 9876543210</option>
                      <option value="MANDIRI-4443322110">Mandiri - 4443322110</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" size={16} aria-hidden="true" />
                  </div>
                </div>

                <div>
                  <label htmlFor={`${dialogId}-purpose`} className="sr-only">Tujuan Pembayaran</label>
                  <input
                    id={`${dialogId}-purpose`}
                    type="text"
                    placeholder="Tujuan Pembayaran"
                    value={form.paymentPurpose}
                    onChange={(e) => setForm({ ...form, paymentPurpose: e.target.value })}
                    className="w-full bg-transparent border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 rounded-lg px-4 py-2.5 text-[13px] font-medium outline-none focus:border-[#5A7ACD] transition-all"
                  />
                </div>

                <hr className="border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 my-2" />

                <div>
                  <label htmlFor={`${dialogId}-notes`} className="sr-only">Catatan Tambahan</label>
                  <textarea
                    id={`${dialogId}-notes`}
                    placeholder="Catatan Tambahan"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="w-full bg-transparent border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 rounded-lg px-4 py-2.5 text-[13px] font-medium outline-none focus:border-[#5A7ACD] transition-all resize-none h-24"
                  />
                </div>

                <hr className="border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 my-2" />

                <div className="relative">
                  <label htmlFor={`${dialogId}-signature`} className="sr-only">Tanda Tangan Digital</label>
                  <select
                    id={`${dialogId}-signature`}
                    value={form.digitalSignature}
                    onChange={(e) => setForm({ ...form, digitalSignature: e.target.value })}
                    className="w-full bg-transparent border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 rounded-lg px-4 py-2.5 text-[13px] font-medium outline-none appearance-none focus:border-[#5A7ACD] transition-all"
                  >
                    <option value="">Tanda Tangan Digital</option>
                    <option value="signature-1">Tanda tangan 1</option>
                    <option value="signature-2">Tanda tangan 2</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" size={16} aria-hidden="true" />
                </div>

                <div className="relative">
                  <label htmlFor={`${dialogId}-stamp`} className="sr-only">Stempel Digital</label>
                  <select
                    id={`${dialogId}-stamp`}
                    value={form.digitalStamp}
                    onChange={(e) => setForm({ ...form, digitalStamp: e.target.value })}
                    className="w-full bg-transparent border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 rounded-lg px-4 py-2.5 text-[13px] font-medium outline-none appearance-none focus:border-[#5A7ACD] transition-all"
                  >
                    <option value="">Stempel Digital</option>
                    <option value="stamp-1">Stempel 1</option>
                    <option value="stamp-2">Stempel 2</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" size={16} aria-hidden="true" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor={`${dialogId}-signed-by`} className="sr-only">Ditandatangani Oleh</label>
                    <input
                      id={`${dialogId}-signed-by`}
                      type="text"
                      placeholder="Ditandatangani Oleh"
                      value={form.signedBy}
                      onChange={(e) => setForm({ ...form, signedBy: e.target.value })}
                      className="w-full bg-transparent border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 rounded-lg px-4 py-2.5 text-[13px] font-medium outline-none focus:border-[#5A7ACD] transition-all"
                    />
                  </div>
                  <div>
                    <label htmlFor={`${dialogId}-signed-as`} className="sr-only">Sebagai Posisi</label>
                    <input
                      id={`${dialogId}-signed-as`}
                      type="text"
                      placeholder="Sebagai Posisi"
                      value={form.signedAs}
                      onChange={(e) => setForm({ ...form, signedAs: e.target.value })}
                      className="w-full bg-transparent border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 rounded-lg px-4 py-2.5 text-[13px] font-medium outline-none focus:border-[#5A7ACD] transition-all"
                    />
                  </div>
                </div>

                <div className="relative">
                  <label htmlFor={`${dialogId}-invoice`} className="sr-only">Invoice</label>
                  <select
                    id={`${dialogId}-invoice`}
                    value={form.invoiceId}
                    onChange={(e) => setForm({ ...form, invoiceId: e.target.value })}
                    className="w-full bg-transparent border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 rounded-lg px-4 py-2.5 text-[13px] font-medium outline-none appearance-none focus:border-[#5A7ACD] transition-all"
                    required
                  >
                    <option value="">Pilih Invoice</option>
                    {invoices.map((invoice) => (
                      <option key={invoice.id} value={invoice.id}>
                        {invoice.invoiceNo} - {invoice.client?.name || "-"}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 opacity-40 pointer-events-none" size={16} aria-hidden="true" />
                </div>

                <div>
                  <label htmlFor={`${dialogId}-payment-date`} className="text-[10px] font-black uppercase tracking-widest opacity-60 block mb-1">
                    Tanggal Pembayaran
                  </label>
                  <input
                    type="date"
                    id={`${dialogId}-payment-date`}
                    value={form.paymentDate}
                    onChange={(e) => setForm({ ...form, paymentDate: e.target.value })}
                    className="w-full bg-transparent border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                    required
                  />
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSaving}
                  className="w-full py-2.5 rounded-lg border border-[#2B2A2A]/40 dark:border-[#F5F2F2]/40 text-[13px] font-bold text-[#2B2A2A] dark:text-[#F5F2F2] hover:bg-[#2B2A2A]/5 dark:hover:bg-[#F5F2F2]/5 transition-all disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full py-2.5 bg-[#5A7ACD] hover:bg-[#FEB05D] disabled:opacity-50 text-white font-bold rounded-lg transition-all text-[13px] shadow-sm active:scale-95"
                >
                  {isSaving ? "Menyimpan..." : editingProof ? "Perbarui" : "Konfirmasi"}
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-[#F5F2F2] border border-[#2B2A2A]/10 rounded-xl p-8 text-[#2B2A2A] shadow-md flex pr-12 h-fit">
              <div className="flex flex-col w-full">
                <div className="flex items-center gap-4">
                  <div className="text-[#5A7ACD]">
                    <Building2 size={36} strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-base font-bold">(Mahasiswa hukum)</p>
                    <p className="text-[10px] font-bold opacity-60">Nomor Telepon: - Email: -</p>
                  </div>
                </div>

                <div className="mt-8 mb-4">
                  <p className="text-sm font-bold">Kwitansi</p>
                </div>

                <div className="space-y-6 text-xs font-bold mt-2">
                  <div className="flex items-end">
                    <span className="w-36">Telah Diterima</span>
                    <span className="mr-2">:</span>
                    <div className="flex-1 border-b border-[#2B2A2A]/40 mb-[2px]" />
                    <span className="mx-2">Rp</span>
                    <div className="w-28 border-b border-[#2B2A2A]/40 mb-[2px] text-right">
                      {Number.isFinite(Number(form.amountPaid)) && Number(form.amountPaid) > 0
                        ? Number(form.amountPaid).toLocaleString("id-ID")
                        : "0,00"}
                    </div>
                  </div>

                  <div className="flex items-end">
                    <span className="w-36">Terbilang</span>
                    <span className="mr-2">:</span>
                    <div className="flex-1 border-b border-[#2B2A2A]/40 mb-[2px]">NOL RUPIAH</div>
                  </div>

                  <div className="flex items-end">
                    <span className="w-36">Tujuan Pembayaran</span>
                    <span className="mr-2">:</span>
                    <div className="flex-1 border-b border-[#2B2A2A]/40 mb-[2px]">{form.paymentPurpose || " "}</div>
                  </div>

                  <div className="pt-6 text-[10px] opacity-70">Pembayaran Transfer Ke Rekening :</div>

                  {selectedInvoice && (
                    <div className="pt-4 border-t border-[#2B2A2A]/10">
                      <p>Invoice: {selectedInvoice.invoiceNo}</p>
                      <p>Klien: {selectedInvoice.client?.name || "-"}</p>
                      <p>Total tagihan: Rp {selectedInvoice.totalAmount.toLocaleString("id-ID")}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}