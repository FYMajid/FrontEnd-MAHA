"use client";

import { useEffect, useRef } from "react";
import { Calendar, ChevronDown, Clock, Play, Square, Upload } from "lucide-react";
import type { CostJournalBillingType } from "@/services/cost-journal";
import type { MatterItem } from "@/services/matters";

type ModalType = "Expense" | "Time";

type Props = {
  modalType: ModalType;
  editingId: string | null;
  onClose: () => void;
  onSave: () => void;
  isSaving: boolean;
  billingType: CostJournalBillingType;
  setBillingType: (value: CostJournalBillingType) => void;
  matterId: string;
  setMatterId: (value: string) => void;
  matters: MatterItem[];
  category: string;
  setCategory: (value: string) => void;
  categoryOptions: string[];
  entryDate: string;
  setEntryDate: (value: string) => void;
  totalCostInput: string;
  setTotalCostInput: (value: string) => void;
  quantityInput: string;
  setQuantityInput: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  selectedHours: number;
  setSelectedHours: (value: number) => void;
  selectedMinutes: number;
  setSelectedMinutes: (value: number) => void;
  isTimerRunning: boolean;
  setIsTimerRunning: (value: boolean | ((previous: boolean) => boolean)) => void;
  getMatterLabel: (matter?: MatterItem | null) => string;
};

function ScrollPicker({
  value,
  onChange,
  range,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  range: number[];
  label: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    containerRef.current?.scrollTo({ top: value * 40, behavior: "smooth" });
  }, [value]);

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-[10px] font-black uppercase tracking-widest opacity-50">{label}</span>
      <div className="relative h-[120px] w-24 overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-[#F5F2F2] to-transparent dark:from-[#2B2A2A]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-gradient-to-t from-[#F5F2F2] to-transparent dark:from-[#2B2A2A]" />
        <div className="pointer-events-none absolute left-0 top-1/2 h-10 w-full -translate-y-1/2 border-y border-[#5A7ACD]/30 bg-[#5A7ACD]/5" />
        <div
          ref={containerRef}
          onScroll={(event) => {
            const index = Math.round(event.currentTarget.scrollTop / 40);
            if (range[index] !== undefined && range[index] !== value) onChange(range[index]);
          }}
          className="no-scrollbar h-full snap-y snap-mandatory overflow-y-scroll py-10"
        >
          {range.map((number) => (
            <div
              key={number}
              className={`flex h-10 snap-center items-center justify-center text-xl font-black transition-opacity ${value === number ? "text-[#5A7ACD]" : "opacity-30"}`}
            >
              {String(number).padStart(2, "0")}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const fieldClass = "min-h-12 w-full rounded-xl border border-[#2B2A2A]/15 bg-white px-4 py-3 text-base font-semibold text-[#2B2A2A] outline-none focus-visible:border-[#5A7ACD] focus-visible:ring-2 focus-visible:ring-[#5A7ACD]/30 dark:border-[#F5F2F2]/20 dark:bg-[#333232] dark:text-[#F5F2F2]";
const labelClass = "text-xs font-bold text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70";

export default function CostJournalModal(props: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const hoursRange = Array.from({ length: 24 }, (_, index) => index);
  const minutesRange = Array.from({ length: 60 }, (_, index) => index);
  const {
    modalType, editingId, onClose, onSave, isSaving, billingType, setBillingType,
    matterId, setMatterId, matters, category, setCategory, categoryOptions,
    entryDate, setEntryDate, totalCostInput, setTotalCostInput, quantityInput,
    setQuantityInput, description, setDescription, selectedHours, setSelectedHours,
    selectedMinutes, setSelectedMinutes, isTimerRunning, setIsTimerRunning, getMatterLabel,
  } = props;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cost-journal-modal-title"
      onClose={onClose}
      className="m-auto max-h-[min(92dvh,900px)] w-[min(100%-2rem,640px)] overflow-hidden rounded-2xl border border-[#2B2A2A]/15 bg-[#F5F2F2] p-0 text-[#2B2A2A] shadow-2xl backdrop:bg-[#2B2A2A]/70 backdrop:backdrop-blur-sm dark:border-[#F5F2F2]/15 dark:bg-[#2B2A2A] dark:text-[#F5F2F2]"
    >
      <div className="flex max-h-[min(92dvh,900px)] flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-[#2B2A2A]/10 bg-white px-5 py-4 dark:border-[#F5F2F2]/10 dark:bg-[#333232] sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <span className="rounded-xl bg-[#5A7ACD] p-2.5 text-white"><Clock size={20} aria-hidden="true" /></span>
            <h2 id="cost-journal-modal-title" className="text-lg font-black leading-tight sm:text-xl">
              {editingId ? "Edit" : "Tambah"} {modalType === "Expense" ? "Pengeluaran" : "Aktivitas"}
            </h2>
          </div>
          {modalType === "Time" && (
            <button
              type="button"
              aria-label={isTimerRunning ? "Hentikan timer" : "Mulai timer"}
              aria-pressed={isTimerRunning}
              onClick={() => setIsTimerRunning((previous) => !previous)}
              className={`flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 font-mono text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A7ACD] sm:px-4 ${isTimerRunning ? "bg-[#FEB05D] text-[#2B2A2A]" : "bg-[#5A7ACD] text-white"}`}
            >
              {String(selectedHours).padStart(2, "0")}:{String(selectedMinutes).padStart(2, "0")}:00
              {isTimerRunning ? <Square size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
          )}
        </header>

        <div className="space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-7">
          {modalType === "Time" && (
            <div className="flex items-center justify-center gap-8 border-b border-[#2B2A2A]/10 pb-5 dark:border-[#F5F2F2]/10">
              <div className="flex flex-col items-center gap-2">
                <ScrollPicker label="Jam" value={selectedHours} onChange={setSelectedHours} range={hoursRange} />
                <span className="text-xs font-semibold">{selectedHours} Jam</span>
              </div>
              <span className="pt-5 text-xl font-bold opacity-40">:</span>
              <div className="flex flex-col items-center gap-2">
                <ScrollPicker label="Menit" value={selectedMinutes} onChange={setSelectedMinutes} range={minutesRange} />
                <span className="text-xs font-semibold">{selectedMinutes} Menit</span>
              </div>
            </div>
          )}

          <div className="flex w-fit rounded-xl border border-[#2B2A2A]/10 bg-white p-1 dark:border-[#F5F2F2]/10 dark:bg-[#333232]">
            {(["BILLABLE", "NON_BILLABLE"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={billingType === value}
                onClick={() => setBillingType(value)}
                className={`min-h-11 rounded-lg px-4 text-xs font-bold focus-visible:outline-2 focus-visible:outline-[#5A7ACD] ${billingType === value ? "bg-[#5A7ACD] text-white" : "opacity-70 hover:opacity-100"}`}
              >
                {value === "BILLABLE" ? "Berbayar" : "Non Berbayar"}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <label className={labelClass} htmlFor="cost-matter">Perkara</label>
              <div className="relative">
                <select id="cost-matter" required value={matterId} onChange={(event) => setMatterId(event.target.value)} className={`${fieldClass} appearance-none pr-10`}>
                  <option value="">Pilih Perkara</option>
                  {matters.map((item) => <option key={item.id} value={item.id}>{getMatterLabel(item)}</option>)}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 opacity-50" size={16} />
              </div>
            </div>
            <div className="grid gap-2">
              <label className={labelClass} htmlFor="cost-category">Kategori</label>
              <div className="relative">
                <select id="cost-category" value={category} onChange={(event) => setCategory(event.target.value)} className={`${fieldClass} appearance-none pr-10`}>
                  <option value="">Pilih Kategori</option>
                  {categoryOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 opacity-50" size={16} />
              </div>
            </div>
            <div className="grid gap-2 sm:col-span-2">
              <label className={labelClass} htmlFor="cost-entry-date">Tanggal</label>
              <div className="relative">
                <input id="cost-entry-date" type="date" required value={entryDate} onChange={(event) => setEntryDate(event.target.value)} className={`${fieldClass} pr-11`} />
                <Calendar aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 opacity-50" size={18} />
              </div>
            </div>
            {modalType === "Expense" ? (
              <>
                <div className="grid gap-2">
                  <label className={labelClass} htmlFor="cost-total">Total Harga</label>
                  <input id="cost-total" type="number" min={0} value={totalCostInput} onChange={(event) => setTotalCostInput(event.target.value)} placeholder="0" className={fieldClass} />
                </div>
                <div className="grid gap-2">
                  <label className={labelClass} htmlFor="cost-quantity">Kuantitas</label>
                  <input id="cost-quantity" type="number" min={1} value={quantityInput} onChange={(event) => setQuantityInput(event.target.value)} placeholder="1" className={fieldClass} />
                </div>
              </>
            ) : (
              <div className="grid gap-4 sm:col-span-2">
                <label className={labelClass} htmlFor="cost-member">Anggota Perkara</label>
                <select id="cost-member" className={fieldClass}>
                  <option value="">Pilih Anggota</option>
                  <option>Aufa Hajran</option><option>Rina Wijaya</option><option>Budi Santoso</option>
                </select>
                <label className={labelClass} htmlFor="cost-hourly-rate">Biaya Per Jam</label>
                <div className="relative">
                  <input id="cost-hourly-rate" type="number" min={0} value={totalCostInput} onChange={(event) => setTotalCostInput(event.target.value)} placeholder="0" className={`${fieldClass} pr-20`} />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold opacity-50">Per Jam</span>
                </div>
                <label className="flex min-h-12 items-center justify-between rounded-xl border border-[#2B2A2A]/10 px-4 text-sm font-semibold dark:border-[#F5F2F2]/10">
                  Kustom Fee <input type="checkbox" className="h-5 w-5 accent-[#5A7ACD]" />
                </label>
                <div className="rounded-xl border border-[#5A7ACD]/20 bg-[#5A7ACD]/5 p-4">
                  <p className="text-xs font-bold text-[#5A7ACD]">Total Biaya</p>
                  <p className="mt-1 text-xl font-black">Rp 0,00</p>
                </div>
              </div>
            )}
            <div className="grid gap-2 sm:col-span-2">
              <label className={labelClass} htmlFor="cost-description">Deskripsi</label>
              <textarea id="cost-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Tulis deskripsi…" rows={3} className={`${fieldClass} resize-y`} />
            </div>
          </div>

          {modalType === "Expense" && (
            <div className="grid gap-2 border-t border-[#2B2A2A]/10 pt-5 dark:border-[#F5F2F2]/10">
              <span className={labelClass}>Unggah Bukti</span>
              <label htmlFor="cost-upload" className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[#2B2A2A]/20 bg-white/60 p-5 text-center hover:border-[#5A7ACD] focus-within:ring-2 focus-within:ring-[#5A7ACD] dark:border-[#F5F2F2]/20 dark:bg-black/10">
                <Upload aria-hidden="true" className="text-[#5A7ACD]" size={24} />
                <span className="text-sm font-semibold">Pilih file bukti</span>
                <span className="text-xs opacity-70">Batas ukuran 5GB</span>
                <input id="cost-upload" type="file" className="sr-only" />
              </label>
            </div>
          )}
        </div>

        <footer className="flex justify-end gap-3 border-t border-[#2B2A2A]/10 bg-white px-5 py-4 dark:border-[#F5F2F2]/10 dark:bg-[#333232] sm:px-7">
          <button type="button" onClick={onClose} className="min-h-11 rounded-lg px-4 text-sm font-bold opacity-70 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-[#5A7ACD]">Batal</button>
          <button type="button" onClick={onSave} disabled={isSaving} className="min-h-11 rounded-xl bg-[#5A7ACD] px-6 text-sm font-bold text-white hover:bg-[#4968B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A7ACD] disabled:cursor-not-allowed disabled:opacity-60">{isSaving ? "Menyimpan…" : "Simpan"}</button>
        </footer>
      </div>
    </dialog>
  );
}