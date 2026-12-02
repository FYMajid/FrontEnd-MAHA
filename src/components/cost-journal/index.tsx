"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Calendar,
  ChevronDown,
  Clock,
  DollarSign,
  Download,
  Plus,
  Search,
  Trash2,
  Pencil,
} from "lucide-react";
import {
  costJournalService,
  CostJournalBillingType,
  CostJournalEntryType,
  CostJournalItem,
} from "@/services/cost-journal";
import { matterService, MatterItem } from "@/services/matters";
import CostJournalModal from "./CostJournalModal";

const DEFAULT_HOURLY_RATE = 500_000;

const EXPENSE_CATEGORY_OPTIONS = [
  "Administration",
  "Court Fee",
  "Transportation",
  "Accommodation",
  "Other",
];

const TIME_CATEGORY_OPTIONS = [
  "Consultation",
  "Drafting",
  "Meeting",
  "Court Session",
  "Research",
];

const getDateKey = (value: string) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return value.slice(0, 10);
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatCurrency = (value: number) =>
  `IDR ${value.toLocaleString("id-ID", { maximumFractionDigits: 0 })}`;

const formatDate = (value: string) => {
  const dateKey = getDateKey(value);
  const parsed = dateKey ? new Date(`${dateKey}T00:00:00`) : new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "-";
  }

  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDuration = (totalMinutes: number) => {
  const safeMinutes = Math.max(0, totalMinutes);
  const hours = Math.floor(safeMinutes / 60);
  const minutes = safeMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

const getMatterLabel = (matter?: CostJournalItem["matter"] | MatterItem | null) => {
  if (!matter) return "-";

  const base = [matter.caseArea, matter.caseType].filter(Boolean).join(" - ");
  if (matter.client?.name) {
    return `${matter.client.name} | ${base || matter.id}`;
  }

  return base || matter.id;
};

const parsePositiveInteger = (value: string) => {
  if (!value.trim()) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.max(0, Math.round(parsed));
};

const toCsvValue = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;

type JournalTab = "ENTRIES" | "TIMESHEET";

type TimesheetSummaryRow = {
  dateKey: string;
  matterId: string;
  matterLabel: string;
  totalMinutes: number;
  billableMinutes: number;
  nonBillableMinutes: number;
  totalCost: number;
};

export default function CostJournalPage() {
  const [activeTab, setActiveTab] = useState<JournalTab>("ENTRIES");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isPeriodOpen, setIsPeriodOpen] = useState(false);
  const [modalType, setModalType] = useState<"Expense" | "Time" | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [selectedHours, setSelectedHours] = useState(0);
  const [selectedMinutes, setSelectedMinutes] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const [billingType, setBillingType] = useState<CostJournalBillingType>("BILLABLE");
  const [matterId, setMatterId] = useState("");
  const [category, setCategory] = useState("");
  const [entryDate, setEntryDate] = useState("");
  const [totalCostInput, setTotalCostInput] = useState("");
  const [quantityInput, setQuantityInput] = useState("");
  const [description, setDescription] = useState("");

  const [entries, setEntries] = useState<CostJournalItem[]>([]);
  const [matters, setMatters] = useState<MatterItem[]>([]);
  const [search, setSearch] = useState("");
  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetForm = useCallback(() => {
    const today = new Date();
    const dateText = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
      today.getDate(),
    ).padStart(2, "0")}`;

    setEditingId(null);
    setBillingType("BILLABLE");
    setMatterId("");
    setCategory("");
    setEntryDate(dateText);
    setTotalCostInput("");
    setQuantityInput("1");
    setDescription("");
    setSelectedHours(0);
    setSelectedMinutes(0);
    setIsTimerRunning(false);
  }, []);

  const loadEntries = useCallback(
    async (searchTerm?: string, tab: JournalTab = activeTab) => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await costJournalService.list({
          search: searchTerm || undefined,
          type: tab === "TIMESHEET" ? "TIME" : undefined,
        });
        setEntries(data);
      } catch {
        setError("Gagal memuat cost journal.");
      } finally {
        setIsLoading(false);
      }
    },
    [activeTab],
  );

  useEffect(() => {
    let isActive = true;

    Promise.allSettled([matterService.list(), costJournalService.list()])
      .then((results) => {
        if (!isActive) return;

        const [matterResult, journalResult] = results;

        if (matterResult.status === "fulfilled") {
          setMatters(matterResult.value);
        }

        if (journalResult.status === "fulfilled") {
          setEntries(journalResult.value);
          setError(null);
        } else {
          setError("Gagal memuat cost journal.");
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
          resetForm();
        }
      });

    return () => {
      isActive = false;
    };
  }, [resetForm]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadEntries(search.trim(), activeTab);
    }, 350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [activeTab, loadEntries, search]);

  const categoryOptions = useMemo(
    () => (modalType === "Expense" ? EXPENSE_CATEGORY_OPTIONS : TIME_CATEGORY_OPTIONS),
    [modalType],
  );

  const hasInvalidPeriod = Boolean(periodStart && periodEnd && periodStart > periodEnd);

  const isWithinPeriod = useCallback(
    (value: string) => {
      if (hasInvalidPeriod) {
        return false;
      }

      const dateKey = getDateKey(value);
      if (!dateKey) {
        return false;
      }

      if (periodStart && dateKey < periodStart) {
        return false;
      }

      if (periodEnd && dateKey > periodEnd) {
        return false;
      }

      return true;
    },
    [hasInvalidPeriod, periodEnd, periodStart],
  );

  const entriesForList = useMemo(
    () => entries.filter((item) => isWithinPeriod(item.entryDate)),
    [entries, isWithinPeriod],
  );

  const timesheetRows = useMemo<TimesheetSummaryRow[]>(() => {
    const rows = new Map<string, TimesheetSummaryRow>();

    for (const item of entriesForList) {
      if (item.entryType !== "TIME") continue;

      const dateKey = getDateKey(item.entryDate);
      if (!dateKey) continue;

      const groupKey = `${dateKey}:${item.matterId}`;
      const durationMinutes = Math.max(0, item.durationMinutes ?? 0);
      const current = rows.get(groupKey);

      if (current) {
        current.totalMinutes += durationMinutes;
        if (item.billingType === "BILLABLE") {
          current.billableMinutes += durationMinutes;
        } else {
          current.nonBillableMinutes += durationMinutes;
        }
        current.totalCost += item.totalCost;
      } else {
        rows.set(groupKey, {
          dateKey,
          matterId: item.matterId,
          matterLabel: getMatterLabel(item.matter),
          totalMinutes: durationMinutes,
          billableMinutes: item.billingType === "BILLABLE" ? durationMinutes : 0,
          nonBillableMinutes: item.billingType === "NON_BILLABLE" ? durationMinutes : 0,
          totalCost: item.totalCost,
        });
      }
    }

    return Array.from(rows.values()).sort((a, b) => {
      if (a.dateKey !== b.dateKey) return b.dateKey.localeCompare(a.dateKey);
      return a.matterLabel.localeCompare(b.matterLabel, "id");
    });
  }, [entriesForList]);

  const timesheetTotals = useMemo(() => {
    return timesheetRows.reduce(
      (acc, item) => {
        acc.totalMinutes += item.totalMinutes;
        acc.billableMinutes += item.billableMinutes;
        acc.nonBillableMinutes += item.nonBillableMinutes;
        acc.totalCost += item.totalCost;
        return acc;
      },
      { totalMinutes: 0, billableMinutes: 0, nonBillableMinutes: 0, totalCost: 0 },
    );
  }, [timesheetRows]);

  const journalSummary = useMemo(() => {
    return entriesForList.reduce(
      (summary, item) => {
        summary.totalCost += item.totalCost;
        summary.entryCount += 1;
        if (item.billingType === "BILLABLE") summary.billableCost += item.totalCost;
        else summary.nonBillableCost += item.totalCost;
        if (item.entryType === "EXPENSE") summary.expenseCount += 1;
        else summary.timeCount += 1;
        return summary;
      },
      { totalCost: 0, billableCost: 0, nonBillableCost: 0, expenseCount: 0, timeCount: 0, entryCount: 0 },
    );
  }, [entriesForList]);

  const hasVisibleData = activeTab === "TIMESHEET" ? timesheetRows.length > 0 : entriesForList.length > 0;

  const openCreateModal = (type: "Expense" | "Time") => {
    resetForm();
    setModalType(type);
    setIsDropdownOpen(false);
  };

  const openEditModal = (item: CostJournalItem) => {
    setEditingId(item.id);
    setModalType(item.entryType === "EXPENSE" ? "Expense" : "Time");
    setBillingType(item.billingType);
    setMatterId(item.matterId);
    setCategory(item.category ?? "");
    setEntryDate(getDateKey(item.entryDate));
    setDescription(item.description ?? "");

    if (item.entryType === "EXPENSE") {
      setQuantityInput(String(item.quantity ?? 1));
      setTotalCostInput(String(item.totalCost));
      setSelectedHours(0);
      setSelectedMinutes(0);
    } else {
      const minutes = Math.max(0, item.durationMinutes ?? 0);
      setSelectedHours(Math.floor(minutes / 60));
      setSelectedMinutes(minutes % 60);
      setTotalCostInput("");
      setQuantityInput("1");
    }
  };

  const handleSave = async () => {
    if (!modalType) return;

    if (!matterId) {
      setError("Matter wajib dipilih.");
      return;
    }

    if (!entryDate) {
      setError("Tanggal wajib diisi.");
      return;
    }

    const entryType: CostJournalEntryType = modalType === "Expense" ? "EXPENSE" : "TIME";

    setIsSaving(true);
    setError(null);

    try {
      if (entryType === "EXPENSE") {
        const totalCost = parsePositiveInteger(totalCostInput);
        if (totalCost === null || totalCost <= 0) {
          throw new Error("Total cost harus lebih dari 0.");
        }

        const quantity = parsePositiveInteger(quantityInput) ?? 1;
        const safeQuantity = quantity <= 0 ? 1 : quantity;
        const unitCost = Math.max(1, Math.round(totalCost / safeQuantity));

        const payload = {
          matterId,
          entryType,
          billingType,
          category: category || undefined,
          entryDate,
          description: description || undefined,
          quantity: safeQuantity,
          unitCost,
        };

        if (editingId) {
          await costJournalService.update(editingId, payload);
        } else {
          await costJournalService.create(payload);
        }
      } else {
        const durationMinutes = selectedHours * 60 + selectedMinutes;
        if (durationMinutes <= 0) {
          throw new Error("Durasi waktu harus lebih dari 0 menit.");
        }

        const payload = {
          matterId,
          entryType,
          billingType,
          category: category || undefined,
          entryDate,
          description: description || undefined,
          durationMinutes,
          hourlyRate: DEFAULT_HOURLY_RATE,
        };

        if (editingId) {
          await costJournalService.update(editingId, payload);
        } else {
          await costJournalService.create(payload);
        }
      }

      await loadEntries(search.trim(), activeTab);
      setModalType(null);
      resetForm();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal menyimpan entry.";
      setError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Hapus entry cost journal ini?");
    if (!confirmed) return;

    setIsDeletingId(id);
    setError(null);
    try {
      await costJournalService.remove(id);
      await loadEntries(search.trim(), activeTab);
    } catch {
      setError("Gagal menghapus entry.");
    } finally {
      setIsDeletingId(null);
    }
  };

  const handlePeriodReset = () => {
    setPeriodStart("");
    setPeriodEnd("");
  };

  const handleExport = useCallback(() => {
    setError(null);

    let filenamePrefix = "entries";
    let headers: string[] = [];
    let rows: Array<Array<string | number>> = [];

    if (activeTab === "TIMESHEET") {
      if (!timesheetRows.length) {
        setError("Tidak ada data timesheet untuk diexport.");
        return;
      }

      filenamePrefix = "timesheet";
      headers = [
        "Tanggal",
        "Matter",
        "Durasi Total",
        "Durasi Billable",
        "Durasi Non-Billable",
        "Total Biaya (IDR)",
      ];
      rows = timesheetRows.map((item) => [
        formatDate(item.dateKey),
        item.matterLabel,
        formatDuration(item.totalMinutes),
        formatDuration(item.billableMinutes),
        formatDuration(item.nonBillableMinutes),
        item.totalCost,
      ]);
    } else {
      if (!entriesForList.length) {
        setError("Tidak ada data cost journal untuk diexport.");
        return;
      }

      headers = [
        "Tanggal",
        "Matter",
        "Entry Type",
        "Billing Type",
        "Category",
        "Durasi",
        "Quantity",
        "Unit Cost (IDR)",
        "Total Cost (IDR)",
        "Description",
      ];
      rows = entriesForList.map((item) => [
        formatDate(item.entryDate),
        getMatterLabel(item.matter),
        item.entryType,
        item.billingType,
        item.category ?? "-",
        item.entryType === "TIME" ? formatDuration(item.durationMinutes ?? 0) : "-",
        item.quantity ?? "-",
        item.unitCost ?? "-",
        item.totalCost,
        item.description ?? "-",
      ]);
    }

    const csvBody = [headers, ...rows]
      .map((row) => row.map((cell) => toCsvValue(cell)).join(","))
      .join("\n");

    const exportDate = getDateKey(new Date().toISOString()) || "today";
    const periodLabel =
      periodStart || periodEnd ? `_${periodStart || "start"}-${periodEnd || "end"}` : "";
    const filename = `cost-journal-${filenamePrefix}-${exportDate}${periodLabel}.csv`;

    const blob = new Blob([`\uFEFF${csvBody}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  }, [activeTab, entriesForList, periodEnd, periodStart, timesheetRows]);

  return (
    <div className="min-h-screen bg-[#F5F2F2] px-4 py-6 font-sans text-[#2B2A2A] dark:bg-[#2B2A2A] dark:text-[#F5F2F2] md:px-10 md:py-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-[#5A7ACD] p-3 text-white">
              <DollarSign size={24} aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Cost Journal</h1>
              <p className="text-xs font-semibold text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">
                Pencatatan Biaya &amp; Waktu Perkara
              </p>
            </div>
          </div>

          <div className="relative self-start sm:self-auto">
            <button
              type="button"
              aria-expanded={isDropdownOpen}
              aria-haspopup="menu"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className="flex min-h-11 items-center gap-2.5 rounded-xl bg-[#5A7ACD] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#4968B8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A7ACD]"
            >
              <Plus size={16} aria-hidden="true" />
              <span>Tambah Entri</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
              />
            </button>
            {isDropdownOpen && (
              <div
                role="menu"
                className="absolute right-0 z-40 mt-2 w-48 overflow-hidden rounded-xl border border-[#2B2A2A]/15 bg-white shadow-lg dark:border-[#F5F2F2]/15 dark:bg-[#333232]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => openCreateModal("Expense")}
                  className="min-h-11 w-full border-b border-[#2B2A2A]/10 px-4 py-3 text-left text-xs font-bold hover:bg-[#5A7ACD] hover:text-white focus-visible:bg-[#5A7ACD] focus-visible:text-white focus-visible:outline-none dark:border-[#F5F2F2]/10"
                >
                  Tambah Pengeluaran
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => openCreateModal("Time")}
                  className="min-h-11 w-full px-4 py-3 text-left text-xs font-bold hover:bg-[#5A7ACD] hover:text-white focus-visible:bg-[#5A7ACD] focus-visible:text-white focus-visible:outline-none"
                >
                  Tambah Aktivitas Waktu
                </button>
              </div>
            )}
          </div>
        </header>

        <section
          aria-label="Filter dan kontrol tampilan"
          className="rounded-2xl border border-[#2B2A2A]/10 bg-white p-4 dark:border-[#F5F2F2]/10 dark:bg-[#333232]"
        >
          <div className="flex flex-wrap items-center gap-4">
            <div
              role="tablist"
              aria-label="Tampilan data jurnal"
              className="flex gap-1 rounded-xl border border-[#2B2A2A]/10 bg-[#F5F2F2] p-1 dark:border-[#F5F2F2]/10 dark:bg-[#2B2A2A]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "ENTRIES"}
                onClick={() => setActiveTab("ENTRIES")}
                className={`flex min-h-11 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#5A7ACD] ${
                  activeTab === "ENTRIES"
                    ? "bg-[#5A7ACD] text-white"
                    : "text-[#2B2A2A]/70 hover:text-[#2B2A2A] dark:text-[#F5F2F2]/70 dark:hover:text-[#F5F2F2]"
                }`}
              >
                <Clock size={14} aria-hidden="true" /> Entri Jurnal
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "TIMESHEET"}
                onClick={() => setActiveTab("TIMESHEET")}
                className={`flex min-h-11 items-center gap-2 rounded-lg px-4 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#5A7ACD] ${
                  activeTab === "TIMESHEET"
                    ? "bg-[#5A7ACD] text-white"
                    : "text-[#2B2A2A]/70 hover:text-[#2B2A2A] dark:text-[#F5F2F2]/70 dark:hover:text-[#F5F2F2]"
                }`}
              >
                <Calendar size={14} aria-hidden="true" /> Timesheet
              </button>
            </div>

            <div className="relative min-w-[220px] flex-1">
              <label htmlFor="cost-journal-search" className="sr-only">
                Cari entri jurnal atau perkara
              </label>
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2B2A2A]/50 dark:text-[#F5F2F2]/50"
                size={16}
              />
              <input
                id="cost-journal-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={activeTab === "TIMESHEET" ? "Cari timesheet atau perkara…" : "Cari deskripsi, kategori, perkara…"}
                className="min-h-11 w-full rounded-xl border border-[#2B2A2A]/10 bg-[#F5F2F2] py-2.5 pl-10 pr-4 text-sm font-medium outline-none focus-visible:border-[#5A7ACD] focus-visible:ring-2 focus-visible:ring-[#5A7ACD]/30 dark:border-[#F5F2F2]/15 dark:bg-[#2B2A2A]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExport}
                disabled={!hasVisibleData}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-[#2B2A2A]/15 px-4 text-xs font-bold hover:border-[#5A7ACD] hover:text-[#5A7ACD] focus-visible:outline-2 focus-visible:outline-[#5A7ACD] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#F5F2F2]/20"
              >
                <Download size={15} aria-hidden="true" /> Export CSV
              </button>
              <button
                type="button"
                aria-expanded={isPeriodOpen}
                onClick={() => setIsPeriodOpen((prev) => !prev)}
                className={`flex min-h-11 items-center gap-2 rounded-xl border px-4 text-xs font-bold focus-visible:outline-2 focus-visible:outline-[#5A7ACD] ${
                  isPeriodOpen
                    ? "border-[#5A7ACD] bg-[#5A7ACD]/10 text-[#5A7ACD]"
                    : "border-[#2B2A2A]/15 hover:border-[#5A7ACD] hover:text-[#5A7ACD] dark:border-[#F5F2F2]/20"
                }`}
              >
                <Calendar size={15} aria-hidden="true" /> Periode
              </button>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">
            <span>Tampilan: {activeTab === "TIMESHEET" ? "Ringkasan Timesheet" : "Daftar Entri"}</span>
            <span>
              Periode: {periodStart ? formatDate(periodStart) : "Semua"} s/d {periodEnd ? formatDate(periodEnd) : "Sekarang"}
            </span>
          </div>

          {isPeriodOpen && (
            <div className="mt-4 rounded-xl border border-[#2B2A2A]/10 bg-[#F5F2F2] p-4 dark:border-[#F5F2F2]/10 dark:bg-[#2B2A2A]">
              <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_1fr_auto]">
                <div className="grid gap-1.5">
                  <label htmlFor="period-start" className="text-xs font-bold text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">
                    Tanggal Mulai
                  </label>
                  <input
                    id="period-start"
                    type="date"
                    value={periodStart}
                    onChange={(e) => setPeriodStart(e.target.value)}
                    className="min-h-11 w-full rounded-xl border border-[#2B2A2A]/15 bg-white px-3 py-2 text-sm font-semibold outline-none focus-visible:border-[#5A7ACD] dark:border-[#F5F2F2]/15 dark:bg-[#333232]"
                  />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="period-end" className="text-xs font-bold text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">
                    Tanggal Akhir
                  </label>
                  <input
                    id="period-end"
                    type="date"
                    value={periodEnd}
                    onChange={(e) => setPeriodEnd(e.target.value)}
                    className="min-h-11 w-full rounded-xl border border-[#2B2A2A]/15 bg-white px-3 py-2 text-sm font-semibold outline-none focus-visible:border-[#5A7ACD] dark:border-[#F5F2F2]/15 dark:bg-[#333232]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handlePeriodReset}
                  className="min-h-11 rounded-xl border border-[#2B2A2A]/15 px-5 text-xs font-bold hover:border-[#5A7ACD] hover:text-[#5A7ACD] focus-visible:outline-2 focus-visible:outline-[#5A7ACD] dark:border-[#F5F2F2]/20"
                >
                  Reset
                </button>
              </div>
              {hasInvalidPeriod && (
                <p role="alert" className="mt-3 text-xs font-bold text-red-600 dark:text-red-400">
                  Tanggal periode tidak valid. Tanggal mulai harus lebih kecil atau sama dengan tanggal akhir.
                </p>
              )}
            </div>
          )}

          {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {isLoading ? (
          <div
            aria-live="polite"
            className="flex min-h-[260px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#2B2A2A]/10 bg-white p-10 text-center dark:border-[#F5F2F2]/10 dark:bg-[#333232]"
          >
            <p className="text-sm font-bold">Memuat catatan biaya dan waktu perkara…</p>
            <p className="text-xs text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">Mohon tunggu sebentar.</p>
          </div>
        ) : !hasVisibleData ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-[#2B2A2A]/10 bg-white p-10 text-center dark:border-[#F5F2F2]/10 dark:bg-[#333232]">
            <h2 className="text-lg font-black">
              {activeTab === "TIMESHEET" ? "Belum ada data timesheet" : "Belum ada catatan biaya perkara"}
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">
              {hasInvalidPeriod
                ? "Sesuaikan rentang tanggal periode agar data dapat ditampilkan."
                : activeTab === "TIMESHEET"
                  ? "Data timesheet muncul otomatis setelah Anda menambahkan entri waktu perkara."
                  : "Catat pengeluaran atau aktivitas waktu perkara pertama Anda melalui tombol di bawah."}
            </p>
            {activeTab === "ENTRIES" && (
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => openCreateModal("Expense")}
                  className="min-h-11 rounded-xl border border-[#2B2A2A]/15 px-4 text-xs font-bold hover:border-[#5A7ACD] hover:text-[#5A7ACD] focus-visible:outline-2 focus-visible:outline-[#5A7ACD] dark:border-[#F5F2F2]/20"
                >
                  + Tambah Pengeluaran
                </button>
                <button
                  type="button"
                  onClick={() => openCreateModal("Time")}
                  className="min-h-11 rounded-xl bg-[#5A7ACD] px-4 text-xs font-bold text-white hover:bg-[#4968B8] focus-visible:outline-2 focus-visible:outline-[#5A7ACD]"
                >
                  + Tambah Aktivitas Waktu
                </button>
              </div>
            )}
          </div>
        ) : (
          <section
            aria-label={activeTab === "TIMESHEET" ? "Tabel ringkasan timesheet" : "Tabel entri biaya perkara"}
            className="rounded-2xl border border-[#2B2A2A]/10 bg-white p-4 dark:border-[#F5F2F2]/10 dark:bg-[#333232] md:p-6"
          >
            {activeTab === "TIMESHEET" ? (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <div className="rounded-xl border border-[#2B2A2A]/10 bg-[#F5F2F2] p-4 dark:border-[#F5F2F2]/10 dark:bg-[#2B2A2A]">
                    <p className="text-xs font-bold text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">Total Durasi</p>
                    <p className="mt-1 text-lg font-black">{formatDuration(timesheetTotals.totalMinutes)}</p>
                  </div>
                  <div className="rounded-xl border border-[#2B2A2A]/10 bg-[#F5F2F2] p-4 dark:border-[#F5F2F2]/10 dark:bg-[#2B2A2A]">
                    <p className="text-xs font-bold text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">Durasi Billable</p>
                    <p className="mt-1 text-lg font-black">{formatDuration(timesheetTotals.billableMinutes)}</p>
                  </div>
                  <div className="rounded-xl border border-[#2B2A2A]/10 bg-[#F5F2F2] p-4 dark:border-[#F5F2F2]/10 dark:bg-[#2B2A2A]">
                    <p className="text-xs font-bold text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">Durasi Non-Billable</p>
                    <p className="mt-1 text-lg font-black">{formatDuration(timesheetTotals.nonBillableMinutes)}</p>
                  </div>
                  <div className="rounded-xl border border-[#2B2A2A]/10 bg-[#F5F2F2] p-4 dark:border-[#F5F2F2]/10 dark:bg-[#2B2A2A]">
                    <p className="text-xs font-bold text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">Total Biaya</p>
                    <p className="mt-1 text-lg font-black text-[#5A7ACD]">{formatCurrency(timesheetTotals.totalCost)}</p>
                  </div>
                </div>

                <div
                  tabIndex={0}
                  role="region"
                  aria-labelledby="timesheet-table-caption"
                  className="overflow-x-auto rounded-xl border border-[#2B2A2A]/10 focus-visible:outline-2 focus-visible:outline-[#5A7ACD] dark:border-[#F5F2F2]/10"
                >
                  <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                    <caption id="timesheet-table-caption" className="sr-only">
                      Ringkasan timesheet per tanggal dan perkara
                    </caption>
                    <thead className="border-b border-[#2B2A2A]/10 bg-[#F5F2F2] text-xs font-bold text-[#2B2A2A]/80 dark:border-[#F5F2F2]/10 dark:bg-[#2B2A2A] dark:text-[#F5F2F2]/80">
                      <tr>
                        <th scope="col" className="px-4 py-3">Tanggal</th>
                        <th scope="col" className="px-4 py-3">Perkara</th>
                        <th scope="col" className="px-4 py-3 text-right">Total</th>
                        <th scope="col" className="px-4 py-3 text-right">Billable</th>
                        <th scope="col" className="px-4 py-3 text-right">Non-Billable</th>
                        <th scope="col" className="px-4 py-3 text-right">Biaya</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2B2A2A]/10 dark:divide-[#F5F2F2]/10">
                      {timesheetRows.map((item) => (
                        <tr key={`${item.dateKey}:${item.matterId}`} className="hover:bg-[#F5F2F2]/60 dark:hover:bg-[#2B2A2A]/50">
                          <td className="whitespace-nowrap px-4 py-3.5 font-semibold">{formatDate(item.dateKey)}</td>
                          <td className="px-4 py-3.5 font-bold">{item.matterLabel}</td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono font-bold">
                            {formatDuration(item.totalMinutes)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono">
                            {formatDuration(item.billableMinutes)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-mono">
                            {formatDuration(item.nonBillableMinutes)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-black text-[#5A7ACD]">
                            {formatCurrency(item.totalCost)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <>
                <div
                  tabIndex={0}
                  role="region"
                  aria-labelledby="entries-table-caption"
                  className="hidden overflow-x-auto rounded-xl border border-[#2B2A2A]/10 focus-visible:outline-2 focus-visible:outline-[#5A7ACD] dark:border-[#F5F2F2]/10 md:block"
                >
                  <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                    <caption id="entries-table-caption" className="sr-only">
                      Daftar entri biaya dan waktu perkara
                    </caption>
                    <thead className="border-b border-[#2B2A2A]/10 bg-[#F5F2F2] text-xs font-bold text-[#2B2A2A]/80 dark:border-[#F5F2F2]/10 dark:bg-[#2B2A2A] dark:text-[#F5F2F2]/80">
                      <tr>
                        <th scope="col" className="px-4 py-3">Tanggal</th>
                        <th scope="col" className="px-4 py-3">Perkara &amp; Deskripsi</th>
                        <th scope="col" className="px-4 py-3">Tipe</th>
                        <th scope="col" className="px-4 py-3">Kategori</th>
                        <th scope="col" className="px-4 py-3">Detail</th>
                        <th scope="col" className="px-4 py-3 text-right">Total Biaya</th>
                        <th scope="col" className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2B2A2A]/10 dark:divide-[#F5F2F2]/10">
                      {entriesForList.map((item) => (
                        <tr key={item.id} className="hover:bg-[#F5F2F2]/60 dark:hover:bg-[#2B2A2A]/50">
                          <td className="whitespace-nowrap px-4 py-3.5 font-semibold">{formatDate(item.entryDate)}</td>
                          <td className="px-4 py-3.5">
                            <p className="font-bold">{getMatterLabel(item.matter)}</p>
                            {item.description && (
                              <p className="mt-0.5 line-clamp-2 text-xs text-[#2B2A2A]/75 dark:text-[#F5F2F2]/75">
                                {item.description}
                              </p>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <div className="flex flex-col items-start gap-1">
                              <span
                                className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                                  item.entryType === "TIME"
                                    ? "bg-[#5A7ACD] text-white"
                                    : "bg-[#FEB05D] text-[#2B2A2A]"
                                }`}
                              >
                                {item.entryType === "TIME" ? "Waktu" : "Biaya"}
                              </span>
                              <span className="text-[11px] font-semibold text-[#2B2A2A]/75 dark:text-[#F5F2F2]/75">
                                {item.billingType === "BILLABLE" ? "Billable" : "Non-Billable"}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-medium">{item.category || "-"}</td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs">
                            {item.entryType === "TIME"
                              ? formatDuration(item.durationMinutes ?? 0)
                              : `${item.quantity ?? 1} x ${formatCurrency(item.unitCost ?? item.totalCost)}`}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right font-black text-[#5A7ACD]">
                            {formatCurrency(item.totalCost)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <div className="inline-flex items-center justify-end gap-2">
                              <button
                                type="button"
                                aria-label={`Edit entri ${getMatterLabel(item.matter)}`}
                                onClick={() => openEditModal(item)}
                                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#2B2A2A]/15 px-3 text-xs font-bold hover:border-[#5A7ACD] hover:text-[#5A7ACD] focus-visible:outline-2 focus-visible:outline-[#5A7ACD] dark:border-[#F5F2F2]/20"
                              >
                                <Pencil size={13} aria-hidden="true" /> Edit
                              </button>
                              <button
                                type="button"
                                aria-label={`Hapus entri ${getMatterLabel(item.matter)}`}
                                onClick={() => void handleDelete(item.id)}
                                disabled={isDeletingId === item.id}
                                className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-red-300 px-3 text-xs font-bold text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-500/40 dark:text-red-400 dark:hover:bg-red-500/10"
                              >
                                <Trash2 size={13} aria-hidden="true" /> {isDeletingId === item.id ? "Menghapus" : "Hapus"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-3 md:hidden">
                  {entriesForList.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl border border-[#2B2A2A]/10 bg-[#F5F2F2] p-4 dark:border-[#F5F2F2]/10 dark:bg-[#2B2A2A]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                              item.entryType === "TIME"
                                ? "bg-[#5A7ACD] text-white"
                                : "bg-[#FEB05D] text-[#2B2A2A]"
                            }`}
                          >
                            {item.entryType === "TIME" ? "Waktu" : "Biaya"}
                          </span>
                          <span className="rounded-md border border-[#2B2A2A]/15 bg-white px-2 py-0.5 text-[11px] font-semibold dark:border-[#F5F2F2]/15 dark:bg-[#333232]">
                            {item.billingType === "BILLABLE" ? "Billable" : "Non-Billable"}
                          </span>
                          {item.category && (
                            <span className="text-[11px] font-bold text-[#5A7ACD]">{item.category}</span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">
                          {formatDate(item.entryDate)}
                        </span>
                      </div>

                      <h3 className="mt-2.5 text-sm font-black">{getMatterLabel(item.matter)}</h3>
                      {item.description && (
                        <p className="mt-1 text-xs text-[#2B2A2A]/75 dark:text-[#F5F2F2]/75">{item.description}</p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#2B2A2A]/10 pt-3 dark:border-[#F5F2F2]/10">
                        <div>
                          <p className="text-base font-black text-[#5A7ACD]">{formatCurrency(item.totalCost)}</p>
                          <p className="font-mono text-xs text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">
                            {item.entryType === "TIME"
                              ? `Durasi ${formatDuration(item.durationMinutes ?? 0)}`
                              : `${item.quantity ?? 1} x ${formatCurrency(item.unitCost ?? item.totalCost)}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-[#2B2A2A]/15 bg-white px-3.5 text-xs font-bold hover:border-[#5A7ACD] hover:text-[#5A7ACD] dark:border-[#F5F2F2]/20 dark:bg-[#333232]"
                          >
                            <Pencil size={14} aria-hidden="true" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(item.id)}
                            disabled={isDeletingId === item.id}
                            className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-red-300 bg-white px-3.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-60 dark:border-red-500/40 dark:bg-[#333232] dark:text-red-400"
                          >
                            <Trash2 size={14} aria-hidden="true" /> {isDeletingId === item.id ? "Menghapus" : "Hapus"}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
        </section>

        

        {modalType && (
          <CostJournalModal
            modalType={modalType}
            editingId={editingId}
            onClose={() => { setModalType(null); resetForm(); }}
            onSave={handleSave}
            isSaving={isSaving}
            billingType={billingType}
            setBillingType={setBillingType}
            matterId={matterId}
            setMatterId={setMatterId}
            matters={matters}
            category={category}
            setCategory={setCategory}
            categoryOptions={categoryOptions}
            entryDate={entryDate}
            setEntryDate={setEntryDate}
            totalCostInput={totalCostInput}
            setTotalCostInput={setTotalCostInput}
            quantityInput={quantityInput}
            setQuantityInput={setQuantityInput}
            description={description}
            setDescription={setDescription}
            selectedHours={selectedHours}
            setSelectedHours={setSelectedHours}
            selectedMinutes={selectedMinutes}
            setSelectedMinutes={setSelectedMinutes}
            isTimerRunning={isTimerRunning}
            setIsTimerRunning={setIsTimerRunning}
            getMatterLabel={getMatterLabel}
          />
        )}
      </div>
    </div>
  );
}