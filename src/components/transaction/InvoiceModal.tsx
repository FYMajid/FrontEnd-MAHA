"use client";

import React, { useEffect, useId, useRef, useState, useMemo } from "react";
import { X, ChevronDown, Building2, Plus, Trash2, Check, Clock, AlertCircle, Calendar } from "lucide-react";
import { InvoiceRecord, InvoiceItem } from "@/services/transactions";

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: InvoiceFormData) => Promise<void>;
  contacts: { id: string; name: string }[];
  matters: { id: string; caseArea: string; caseType: string; clientId: string }[];
  editingInvoice?: InvoiceRecord | null;
  isSaving?: boolean;
}

interface BillingItem {
  id: number;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

interface InvoiceFormData {
  clientId: string;
  matterId: string;
  invoiceNo: string;
  invoiceDate: string;
  dueDate: string;
  paymentTerms: string;
  description: string;
  notes: string;
  taxPercent: number;
  items: BillingItem[];
  kepadaPhone: string;
  kepadaEmail: string;
  kepadaProvince: string;
  kepadaCity: string;
  kepadaZipCode: string;
  kepadaAddress: string;
  pengirimPhone: string;
  pengirimEmail: string;
  pengirimProvince: string;
  pengirimCity: string;
  pengirimZipCode: string;
  pengirimAddress: string;
  tagihan: string;
  diskon: number;
  akunBank: string;
  isTermin: boolean;
  terminDate: string;
  tandaTangan: boolean;
  stempel: boolean;
  ditandatanganiOleh: string;
  sebagatPosisi: string;
  pemberiPersetujuan: string;
}

const initialFormState: InvoiceFormData = {
  clientId: "",
  matterId: "",
  invoiceNo: "INV-001",
  invoiceDate: new Date().toISOString().split("T")[0],
  dueDate: "",
  paymentTerms: "Net 30",
  description: "",
  notes: "",
  taxPercent: 10,
  items: [],
  kepadaPhone: "",
  kepadaEmail: "",
  kepadaProvince: "",
  kepadaCity: "",
  kepadaZipCode: "",
  kepadaAddress: "",
  pengirimPhone: "",
  pengirimEmail: "",
  pengirimProvince: "",
  pengirimCity: "",
  pengirimZipCode: "",
  pengirimAddress: "",
  tagihan: "",
  diskon: 0,
  akunBank: "",
  isTermin: false,
  terminDate: "",
  tandaTangan: false,
  stempel: false,
  ditandatanganiOleh: "",
  sebagatPosisi: "",
  pemberiPersetujuan: "",
};

export default function InvoiceModal({
  isOpen,
  onClose,
  onSave,
  contacts,
  matters,
  editingInvoice,
  isSaving = false,
}: InvoiceModalProps) {
  const dialogId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState<InvoiceFormData>(initialFormState);
  const [itemDescription, setItemDescription] = useState("");
  const [itemQty, setItemQty] = useState("1");
  const [itemRate, setItemRate] = useState("");
  const [taxPercent, setTaxPercent] = useState("10");

  const subtotal = form.items.reduce((sum, item) => sum + item.amount, 0);
  const tax = subtotal * (parseFloat(taxPercent || "0") / 100);
  const total = subtotal + tax;

  const filteredMatters = useMemo(
    () => matters.filter((m) => m.clientId === form.clientId),
    [matters, form.clientId],
  );

  useEffect(() => {
    if (!isOpen) return;

    if (editingInvoice) {
      setForm({
        clientId: editingInvoice.clientId,
        matterId: editingInvoice.matterId,
        invoiceNo: editingInvoice.invoiceNo || "INV-001",
        invoiceDate: editingInvoice.invoiceDate.split("T")[0],
        dueDate: editingInvoice.dueDate.split("T")[0],
        paymentTerms: editingInvoice.paymentTerms || "Net 30",
        description: editingInvoice.description || "",
        notes: editingInvoice.notes || "",
        taxPercent: editingInvoice.taxPercent,
        items: editingInvoice.items.map((item) => ({
          id: item.id ? Number(item.id) : Date.now(),
          description: item.description,
          quantity: item.quantity,
          rate: item.rate,
          amount: item.amount,
        })),
        kepadaPhone: (editingInvoice as any).kepadaPhone || "",
        kepadaEmail: (editingInvoice as any).kepadaEmail || "",
        kepadaProvince: (editingInvoice as any).kepadaProvince || "",
        kepadaCity: (editingInvoice as any).kepadaCity || "",
        kepadaZipCode: (editingInvoice as any).kepadaZipCode || "",
        kepadaAddress: (editingInvoice as any).kepadaAddress || "",
        pengirimPhone: (editingInvoice as any).pengirimPhone || "",
        pengirimEmail: (editingInvoice as any).pengirimEmail || "",
        pengirimProvince: (editingInvoice as any).pengirimProvince || "",
        pengirimCity: (editingInvoice as any).pengirimCity || "",
        pengirimZipCode: (editingInvoice as any).pengirimZipCode || "",
        pengirimAddress: (editingInvoice as any).pengirimAddress || "",
        tagihan: (editingInvoice as any).tagihan || "",
        diskon: (editingInvoice as any).diskon || 0,
        akunBank: (editingInvoice as any).akunBank || "",
        isTermin: (editingInvoice as any).isTermin || false,
        terminDate: (editingInvoice as any).terminDate || "",
        tandaTangan: (editingInvoice as any).tandaTangan || false,
        stempel: (editingInvoice as any).stempel || false,
        ditandatanganiOleh: (editingInvoice as any).ditandatanganiOleh || "",
        sebagatPosisi: (editingInvoice as any).sebagatPosisi || "",
        pemberiPersetujuan: (editingInvoice as any).pemberiPersetujuan || "",
      });
      setTaxPercent(String(editingInvoice.taxPercent));
    } else {
      setForm({
        ...initialFormState,
        invoiceDate: new Date().toISOString().split("T")[0],
        invoiceNo: "INV-001",
      });
      setTaxPercent("10");
    }
  }, [isOpen, editingInvoice]);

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

  const addBillingItem = () => {
    if (itemDescription && itemQty && itemRate) {
      const newItem: BillingItem = {
        id: Date.now(),
        description: itemDescription,
        quantity: parseInt(itemQty),
        rate: parseFloat(itemRate),
        amount: parseInt(itemQty) * parseFloat(itemRate),
      };
      setForm({ ...form, items: [...form.items, newItem] });
      setItemDescription("");
      setItemQty("1");
      setItemRate("");
    }
  };

  const removeBillingItem = (id: number) => {
    setForm({ ...form, items: form.items.filter((item) => item.id !== id) });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    await onSave(form);
  };

  if (!isOpen) return null;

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
        className="w-full max-w-[96%] h-[92vh] flex rounded-[3rem] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 bg-[#F5F2F2] dark:bg-[#2B2A2A] shadow-2xl overflow-hidden animate-in zoom-in duration-300"
      >
        <div className="w-[45%] p-8 border-r border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10 overflow-y-auto no-scrollbar bg-white dark:bg-[#2B2A2A] flex flex-col">
          <div className="flex justify-between items-center mb-8 shrink-0">
            <h2
              id={`${dialogId}-title`}
              className="text-[#2B2A2A] dark:text-[#F5F2F2] text-xl font-black uppercase tracking-tighter leading-tight"
            >
              {editingInvoice ? "Edit" : "Tambah"} Invoice
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="p-2 hover:bg-[#2B2A2A]/5 dark:hover:bg-[#F5F2F2]/5 rounded-full transition-all text-[#2B2A2A] dark:text-[#F5F2F2]"
              aria-label="Tutup modal"
            >
              <X size={24} aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-6">
            <section className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${dialogId}-client`}
                    className="text-[10px] font-black uppercase ml-1 tracking-widest opacity-60 block mb-1"
                  >
                    Kontak
                  </label>
                  <select
                    id={`${dialogId}-client`}
                    value={form.clientId}
                    onChange={(e) => setForm({ ...form, clientId: e.target.value, matterId: "" })}
                    className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD]"
                    required
                  >
                    <option value="">Pilih Kontak</option>
                    {contacts.map((contact) => (
                      <option key={contact.id} value={contact.id}>
                        {contact.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor={`${dialogId}-matter`}
                    className="text-[10px] font-black uppercase ml-1 tracking-widest opacity-60 block mb-1"
                  >
                    Perkara
                  </label>
                  <select
                    id={`${dialogId}-matter`}
                    value={form.matterId}
                    onChange={(e) => setForm({ ...form, matterId: e.target.value })}
                    disabled={!form.clientId}
                    className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD] disabled:opacity-50"
                    required
                  >
                    <option value="">Pilih Perkara</option>
                    {filteredMatters.map((matter) => (
                      <option key={matter.id} value={matter.id}>
                        {matter.caseArea} - {matter.caseType}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`${dialogId}-invoice-date`}
                    className="text-[10px] font-black uppercase ml-1 tracking-widest opacity-60 block mb-1"
                  >
                    Tanggal
                  </label>
                  <input
                    type="date"
                    id={`${dialogId}-invoice-date`}
                    value={form.invoiceDate}
                    onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })}
                    className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${dialogId}-invoice-no`}
                    className="text-[10px] font-black uppercase ml-1 tracking-widest opacity-60 block mb-1"
                  >
                    Nomor Invoice
                  </label>
                  <input
                    type="text"
                    id={`${dialogId}-invoice-no`}
                    value={form.invoiceNo}
                    onChange={(e) => setForm({ ...form, invoiceNo: e.target.value })}
                    placeholder="INV-001"
                    className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                    required
                  />
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor={`${dialogId}-due-date`} className="text-[10px] font-black uppercase ml-1 tracking-widest opacity-60 block mb-1">
                    Jatuh Tempo
                  </label>
                  <input
                    type="date"
                    id={`${dialogId}-due-date`}
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor={`${dialogId}-payment-terms`} className="text-[10px] font-black uppercase ml-1 tracking-widest opacity-60 block mb-1">
                    Payment Terms
                  </label>
                  <input
                    type="text"
                    id={`${dialogId}-payment-terms`}
                    value={form.paymentTerms}
                    onChange={(e) => setForm({ ...form, paymentTerms: e.target.value })}
                    className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                  />
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Kepada Yth:</h3>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="tel"
                  id={`${dialogId}-kepada-phone`}
                  value={form.kepadaPhone}
                  onChange={(e) => setForm({ ...form, kepadaPhone: e.target.value })}
                  placeholder="Nomor Telepon"
                  className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                />
                <input
                  type="email"
                  id={`${dialogId}-kepada-email`}
                  value={form.kepadaEmail}
                  onChange={(e) => setForm({ ...form, kepadaEmail: e.target.value })}
                  placeholder="Email"
                  className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                />
                <select
                  id={`${dialogId}-kepada-province`}
                  value={form.kepadaProvince}
                  onChange={(e) => setForm({ ...form, kepadaProvince: e.target.value })}
                  className="col-span-2 w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD]"
                >
                  <option>Pilih Provinsi</option>
                  <option>Jakarta</option>
                  <option>Bandung</option>
                  <option>Surabaya</option>
                </select>
                <input
                  type="text"
                  id={`${dialogId}-kepada-city`}
                  value={form.kepadaCity}
                  onChange={(e) => setForm({ ...form, kepadaCity: e.target.value })}
                  placeholder="Kota"
                  className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                />
                <input
                  type="text"
                  id={`${dialogId}-kepada-zip`}
                  value={form.kepadaZipCode}
                  onChange={(e) => setForm({ ...form, kepadaZipCode: e.target.value })}
                  placeholder="Kode Pos"
                  className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                />
                <textarea
                  id={`${dialogId}-kepada-address`}
                  value={form.kepadaAddress}
                  onChange={(e) => setForm({ ...form, kepadaAddress: e.target.value })}
                  placeholder="Alamat"
                  rows={2}
                  className="col-span-2 w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD] resize-none"
                />
              </div>
            </section>

            <section className="space-y-3">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Pengirim:</h3>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="tel"
                  id={`${dialogId}-pengirim-phone`}
                  value={form.pengirimPhone}
                  onChange={(e) => setForm({ ...form, pengirimPhone: e.target.value })}
                  placeholder="Nomor Telepon"
                  className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                />
                <input
                  type="email"
                  id={`${dialogId}-pengirim-email`}
                  value={form.pengirimEmail}
                  onChange={(e) => setForm({ ...form, pengirimEmail: e.target.value })}
                  placeholder="Email"
                  className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                />
                <select
                  id={`${dialogId}-pengirim-province`}
                  value={form.pengirimProvince}
                  onChange={(e) => setForm({ ...form, pengirimProvince: e.target.value })}
                  className="col-span-2 w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD]"
                >
                  <option>Pilih Provinsi</option>
                  <option>Jakarta</option>
                  <option>Bandung</option>
                  <option>Surabaya</option>
                </select>
                <input
                  type="text"
                  id={`${dialogId}-pengirim-city`}
                  value={form.pengirimCity}
                  onChange={(e) => setForm({ ...form, pengirimCity: e.target.value })}
                  placeholder="Kota"
                  className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                />
                <input
                  type="text"
                  id={`${dialogId}-pengirim-zip`}
                  value={form.pengirimZipCode}
                  onChange={(e) => setForm({ ...form, pengirimZipCode: e.target.value })}
                  placeholder="Kode Pos"
                  className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                />
                <textarea
                  id={`${dialogId}-pengirim-address`}
                  value={form.pengirimAddress}
                  onChange={(e) => setForm({ ...form, pengirimAddress: e.target.value })}
                  placeholder="Alamat"
                  rows={2}
                  className="col-span-2 w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD] resize-none"
                />
              </div>
            </section>

            <section className="space-y-3">
              <select
                id={`${dialogId}-tagihan`}
                value={form.tagihan}
                onChange={(e) => setForm({ ...form, tagihan: e.target.value })}
                className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD]"
              >
                <option>Pilih Tagihan</option>
                <option>Layanan</option>
                <option>Biaya</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <input
                    type="number"
                    id={`${dialogId}-pajak`}
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(e.target.value)}
                    placeholder="Pajak"
                    className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD] pr-10"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black opacity-60">%</span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    id={`${dialogId}-diskon`}
                    value={form.diskon}
                    onChange={(e) => setForm({ ...form, diskon: parseFloat(e.target.value) || 0 })}
                    placeholder="Diskon"
                    className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD] pr-10"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black opacity-60">%</span>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <select
                id={`${dialogId}-akun-bank`}
                value={form.akunBank}
                onChange={(e) => setForm({ ...form, akunBank: e.target.value })}
                className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD]"
              >
                <option>Akun Bank Tujuan</option>
                <option>BCA 123456</option>
                <option>Mandiri 654321</option>
              </select>
              <div className="flex gap-2">
                <label className="flex items-center gap-2 flex-1 cursor-pointer">
                  <div
                    onClick={() => setForm({ ...form, isTermin: false })}
                    className={`w-4 h-4 rounded-full border-2 border-[#5A7ACD] flex items-center justify-center transition-all ${!form.isTermin ? "bg-[#5A7ACD]" : ""}`}
                  >
                    {!form.isTermin && <div className="w-2 h-2 rounded-full bg-white" aria-hidden="true" />}
                  </div>
                  <span className="text-[10px] font-bold">Termin</span>
                </label>
                <label className="flex items-center gap-2 flex-1 cursor-pointer">
                  <div
                    onClick={() => setForm({ ...form, isTermin: true })}
                    className={`w-4 h-4 rounded-full border-2 border-[#5A7ACD] flex items-center justify-center transition-all ${form.isTermin ? "bg-[#5A7ACD]" : ""}`}
                  >
                    {form.isTermin && <div className="w-2 h-2 rounded-full bg-white" aria-hidden="true" />}
                  </div>
                  <span className="text-[10px] font-bold">Non Termin</span>
                </label>
              </div>
              <input
                type="date"
                id={`${dialogId}-termin-date`}
                value={form.terminDate}
                onChange={(e) => setForm({ ...form, terminDate: e.target.value })}
                className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
              />
            </section>

            <section className="space-y-3">
              <textarea
                id={`${dialogId}-notes`}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Catatan tambahan"
                rows={3}
                className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none resize-none focus:border-[#5A7ACD]"
              />
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  id={`${dialogId}-tanda-tangan`}
                  checked={form.tandaTangan}
                  onChange={(e) => setForm({ ...form, tandaTangan: e.target.checked })}
                  className="w-4 h-4 border-2 border-[#5A7ACD] rounded"
                />
                <span className="text-[10px] font-bold">Tanda Tangan Digital</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  id={`${dialogId}-stempel`}
                  checked={form.stempel}
                  onChange={(e) => setForm({ ...form, stempel: e.target.checked })}
                  className="w-4 h-4 border-2 border-[#5A7ACD] rounded"
                />
                <span className="text-[10px] font-bold">Stempel Digital</span>
              </label>
              <select
                id={`${dialogId}-ditandatangani-oleh`}
                value={form.ditandatanganiOleh}
                onChange={(e) => setForm({ ...form, ditandatanganiOleh: e.target.value })}
                className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD]"
              >
                <option>Ditandatangani Oleh</option>
                <option>Aufa Hajran</option>
                <option>Rina Wijaya</option>
              </select>
              <input
                type="text"
                id={`${dialogId}-sebagat-posisi`}
                value={form.sebagatPosisi}
                onChange={(e) => setForm({ ...form, sebagatPosisi: e.target.value })}
                placeholder="Sebagai Posisi"
                className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
              />
              <select
                id={`${dialogId}-pemberi-persetujuan`}
                value={form.pemberiPersetujuan}
                onChange={(e) => setForm({ ...form, pemberiPersetujuan: e.target.value })}
                className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none appearance-none focus:border-[#5A7ACD]"
              >
                <option>Pemberi Persetujuan</option>
                <option>Director</option>
                <option>Manager</option>
              </select>
            </section>

            <section className="space-y-3 pt-4 border-t border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10">
              <h3 className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-3">Billing Items</h3>
              <div className="grid grid-cols-12 gap-3 mb-3">
                <div className="col-span-5">
                  <input
                    type="text"
                    placeholder="Deskripsi"
                    value={itemDescription}
                    onChange={(e) => setItemDescription(e.target.value)}
                    className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                  />
                </div>
                <div className="col-span-2">
                  <input
                    type="number"
                    placeholder="Qty"
                    value={itemQty}
                    onChange={(e) => setItemQty(e.target.value)}
                    className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                    min="1"
                  />
                </div>
                <div className="col-span-3">
                  <input
                    type="number"
                    placeholder="Rate"
                    value={itemRate}
                    onChange={(e) => setItemRate(e.target.value)}
                    className="w-full bg-[#F5F2F2] dark:bg-[#333232] border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 rounded-2xl p-3 text-sm font-bold outline-none focus:border-[#5A7ACD]"
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="col-span-2">
                  <button
                    type="button"
                    onClick={addBillingItem}
                    className="w-full bg-[#5A7ACD] hover:bg-[#4867b5] text-white font-bold text-xs uppercase tracking-widest rounded-2xl transition-all py-3"
                  >
                    Add
                  </button>
                </div>
              </div>

              {form.items.length > 0 && (
                <div className="space-y-2 max-h-60 overflow-y-auto no-scrollbar">
                  {form.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3 rounded-2xl border border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 bg-white/60 dark:bg-[#1A1A1A]/80">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold truncate">{item.description}</p>
                        <p className="text-xs opacity-60">
                          Qty: {item.quantity} × Rp {item.rate.toLocaleString()} = Rp {item.amount.toLocaleString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeBillingItem(item.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"
                        aria-label={`Hapus item ${item.description}`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#2B2A2A]/5 dark:border-[#F5F2F2]/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 border border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20 hover:bg-[#2B2A2A]/5 dark:hover:bg-[#F5F2F2]/5 text-[#2B2A2A] dark:text-[#F5F2F2] font-black text-xs uppercase tracking-widest rounded-2xl transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving || form.items.length === 0}
                  className="px-6 py-3 bg-[#5A7ACD] hover:bg-[#FEB05D] disabled:opacity-50 text-white hover:text-[#2B2A2A] font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-lg shadow-[#5A7ACD]/20"
                >
                  {isSaving ? "Menyimpan..." : "Konfirmasi"}
                </button>
              </div>
            </section>
          </form>
        </div>

        <div className="w-[55%] bg-[#F5F2F2] dark:bg-[#4A4949] p-8 overflow-y-auto no-scrollbar shadow-inner flex flex-col items-center justify-start">
          <div className="w-full max-w-2xl bg-white dark:bg-[#333232] p-12 rounded-lg shadow-2xl text-[#2B2A2A] dark:text-[#F5F2F2]">
            <div className="text-center mb-8 pb-8 border-b-2 border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20">
              <h2 className="text-lg font-black uppercase tracking-tight mb-2">
                ({contacts.find((c) => c.id === form.clientId)?.name || "Mahasiswa hukum"})
              </h2>
              <p className="text-xs opacity-60">Nomor Telepon: {form.kepadaPhone || "-"}</p>
              <p className="text-xs opacity-60">Email: {form.kepadaEmail || "-"}</p>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-8 pb-8 border-b-2 border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20">
              <div>
                <p className="text-xs font-black uppercase tracking-wide opacity-60 mb-2">Kepada Yth:</p>
                <p className="font-bold text-sm uppercase mb-3">{contacts.find((c) => c.id === form.clientId)?.name || "Nama Client"}</p>
                <p className="text-xs opacity-60 mb-1">
                  Perkara &nbsp; : &nbsp; {matters.find((m) => m.id === form.matterId)?.caseArea || "-"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs opacity-60">Nomor invoice</p>
                <p className="font-bold text-sm mb-3">{form.invoiceNo || "INV-001"}</p>
                <p className="text-xs opacity-60">Tanggal</p>
                <p className="font-bold text-sm">
                  {form.invoiceDate ? new Date(form.invoiceDate).toLocaleDateString("id-ID") : "-"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-8 pb-8">
              <div>
                <p className="text-xs font-black uppercase tracking-wide opacity-60 mb-3">Kepada Yth:</p>
                <p className="text-xs mb-2">{form.kepadaPhone || "-"}</p>
                <p className="text-xs mb-2">{form.kepadaCity || "-"}</p>
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide opacity-60 mb-3">Pengirim:</p>
                <p className="text-sm font-black uppercase mb-1">
                  ({contacts.find((c) => c.id === form.clientId)?.name || "Mahasiswa hukum"})
                </p>
              </div>
            </div>

            <div className="mb-8">
              <p className="text-xs font-black uppercase tracking-wide opacity-60 mb-2">
                Perkara &nbsp; : &nbsp; {matters.find((m) => m.id === form.matterId)?.caseArea || "-"}
              </p>
            </div>

            <div className="mb-8">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b-2 border-[#2B2A2A]/30 dark:border-[#F5F2F2]/30">
                    <th className="text-left py-3 font-black uppercase tracking-wide opacity-60">TIPE</th>
                    <th className="text-left py-3 font-black uppercase tracking-wide opacity-60">KETERANGAN</th>
                    <th className="text-center py-3 font-black uppercase tracking-wide opacity-60">TANGGAL</th>
                    <th className="text-right py-3 font-black uppercase tracking-wide opacity-60">JUMLAH</th>
                    <th className="text-right py-3 font-black uppercase tracking-wide opacity-60">SUB TOTAL</th>
                  </tr>
                </thead>
                <tbody>
                  {form.items.length > 0 ? (
                    form.items.map((item, idx) => (
                      <tr key={item.id} className="border-b border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10 hover:bg-[#5A7ACD]/5">
                        <td className="py-3 text-xs">{form.tagihan || "Layanan"}</td>
                        <td className="py-3 text-xs">{item.description}</td>
                        <td className="py-3 text-center text-xs">
                          {form.invoiceDate ? new Date(form.invoiceDate).toLocaleDateString("id-ID") : "-"}
                        </td>
                        <td className="py-3 text-right text-xs">{item.quantity}</td>
                        <td className="py-3 text-right text-xs font-bold">Rp {item.amount.toLocaleString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr className="border-b border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10">
                      <td colSpan={5} className="py-6 text-center opacity-30 italic text-xs">
                        Tidak diketahui
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 mb-8 pb-8 border-b border-[#2B2A2A]/20 dark:border-[#F5F2F2]/20">
              <div className="flex justify-between text-xs">
                <span>Pembayaran Transfer Ke Rekening :</span>
                <span className="font-bold">Sub Total</span>
                <span className="font-bold">Rp {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span></span>
                <span className="font-bold">Total</span>
                <span className="font-bold text-[#5A7ACD] dark:text-[#FEB05D]">Rp {total.toLocaleString()}</span>
              </div>
            </div>

            <div className="text-xs">
              <p>
                <span className="font-black">Jatuh Tempo</span> &nbsp; : &nbsp;
                <span>{form.dueDate ? new Date(form.dueDate).toLocaleDateString("id-ID") : "-"}</span>
              </p>
            </div>

            <div className="text-right mt-8 pt-8 border-t border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10">
              <p className="text-[10px] text-[#5A7ACD] dark:text-[#FEB05D] font-black uppercase tracking-widest cursor-pointer hover:opacity-60">
                Format Kami
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}