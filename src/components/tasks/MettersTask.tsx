"use client";

import { Fragment, useMemo, useState } from 'react';
import { Search, Clock, Calendar, AlertCircle, Clock3, ChevronDown, ChevronUp } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  matter: string;
  matterId: number;
  assignee: string;
  priority: 'Normal' | 'Tinggi' | 'Urgent';
  dueDate: string;
  status: 'To Do' | 'In Progress' | 'Review' | 'Done';
}

export default function MatterTaskPage() {
  const [open, setOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [collapsedMatters, setCollapsedMatters] = useState<Set<string>>(new Set());

  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: 'Persiapan Dokumen Gugatan', matter: 'Perkara Perdata A', matterId: 1, assignee: 'Aufa Hajran', priority: 'Tinggi', dueDate: '15 Apr 2026', status: 'To Do' },
    { id: 2, title: 'Review Kontrak Klien', matter: 'Perkara Perdata A', matterId: 1, assignee: 'Rina Wijaya', priority: 'Normal', dueDate: '18 Apr 2026', status: 'In Progress' },
    { id: 3, title: 'Koordinasi dengan Pengadilan', matter: 'Perkara Pidana B', matterId: 2, assignee: 'Budi Santoso', priority: 'Urgent', dueDate: '12 Apr 2026', status: 'In Progress' },
    { id: 4, title: 'Sidang Pembacaan Putusan', matter: 'Perkara Pidana C', matterId: 3, assignee: 'Aufa Hajran', priority: 'Urgent', dueDate: '20 Apr 2026', status: 'Review' },
    { id: 5, title: 'Pengurusan Surat Kuasa', matter: 'Perkara Perdata A', matterId: 1, assignee: 'Rina Wijaya', priority: 'Normal', dueDate: '10 Apr 2026', status: 'Done' }
  ]);

  const columns = ['To Do', 'In Progress', 'Review', 'Done'] as const;
  const filteredTasks = useMemo(
    () => tasks.filter((task) => `${task.title} ${task.matter} ${task.assignee}`.toLowerCase().includes(searchTerm.toLowerCase())),
    [tasks, searchTerm]
  );

  const groupedTasks = useMemo(() => {
    const groups = new Map<string, Task[]>();
    for (const task of filteredTasks) {
      const group = groups.get(task.matter) ?? [];
      group.push(task);
      groups.set(task.matter, group);
    }
    return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [filteredTasks]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Urgent': return 'bg-red-500 text-white';
      case 'Tinggi': return 'bg-orange-500 text-white';
      case 'Normal': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getPriorityIcon = (priority: string) => priority === 'Urgent' || priority === 'Tinggi'
    ? <AlertCircle size={12} aria-hidden="true" />
    : <Clock3 size={12} aria-hidden="true" />;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Done': return 'text-green-600 dark:text-green-400';
      case 'In Progress': return 'text-blue-600 dark:text-blue-400';
      case 'Review': return 'text-amber-600 dark:text-amber-400';
      default: return 'text-gray-600 dark:text-gray-400';
    }
  };

  const toggleMatter = (matter: string) => {
    const next = new Set(collapsedMatters);
    if (next.has(matter)) next.delete(matter);
    else next.add(matter);
    setCollapsedMatters(next);
  };

  const handleTaskClick = (taskId: number) => {
    setSelectedTaskId(taskId);
    setOpen(true);
  };

  return (
    <main className="min-h-screen bg-[#F5F2F2] text-[#2B2A2A] transition-colors duration-300 dark:bg-[#2B2A2A] dark:text-[#F5F2F2]">
      <section className="mx-auto max-w-[1600px] bg-white dark:bg-[#2B2A2A] p-6 rounded-lg">
        <header className="flex flex-col gap-5 border-b border-[#2B2A2A]/10 pb-5 dark:border-[#F5F2F2]/10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.22em] text-[#5A7ACD]">Matter workspace</p>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">Tugas Perkara</h1>
            <p className="mt-2 max-w-xl text-sm text-[#2B2A2A]/60 dark:text-[#F5F2F2]/60">Pantau pekerjaan tim berdasarkan tahap penyelesaian.</p>
          </div>
          <div>
            <label className="relative block sm:max-w-xs">
            <span className="sr-only">Cari tugas</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#2B2A2A]/40 dark:text-[#F5F2F2]/40" size={16} aria-hidden="true" />
            <input
              type="search"
              placeholder="Cari tugas, perkara, atau PIC"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="min-h-11 w-full rounded-xl border border-[#2B2A2A]/10 bg-white pl-11 pr-4 text-sm font-semibold outline-none transition-colors placeholder:text-[#2B2A2A]/40 focus:border-[#5A7ACD] dark:border-[#F5F2F2]/10 dark:bg-[#333232] dark:placeholder:text-[#F5F2F2]/40"
            />
          </label>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <button type="button" className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#5A7ACD] px-4 text-xs font-black text-[#F5F2F2] transition-colors hover:bg-[#FEB05D] hover:text-[#2B2A2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A7ACD]">
              <Clock size={15} aria-hidden="true" /> Time Entries
            </button>
            <button type="button" className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#2B2A2A]/10 px-4 text-xs font-bold transition-colors hover:border-[#5A7ACD] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A7ACD] dark:border-[#F5F2F2]/10">
              <Calendar size={15} aria-hidden="true" /> Timesheet
            </button>
          </div>
        </header>
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl border border-[#2B2A2A]/10 bg-white dark:border-[#F5F2F2]/10 dark:bg-[#333232] overflow-hidden">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[#F5F2F2]/60 dark:bg-[#2B2A2A]/40 border-b border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10">
                <tr>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-[#2B2A2A]/50 dark:text-[#F5F2F2]/50">Tugas</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-[#2B2A2A]/50 dark:text-[#F5F2F2]/50">Prioritas</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-[#2B2A2A]/50 dark:text-[#F5F2F2]/50">Status</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-[#2B2A2A]/50 dark:text-[#F5F2F2]/50">PIC</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-[#2B2A2A]/50 dark:text-[#F5F2F2]/50">Tenggat</th>
                  <th className="px-4 py-3 text-[10px] font-black uppercase tracking-wider text-[#2B2A2A]/50 dark:text-[#F5F2F2]/50 text-right pr-4">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2B2A2A]/5 dark:divide-[#F5F2F2]/10">
                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center font-semibold text-[#2B2A2A]/40 dark:text-[#F5F2F2]/40">Tidak ada tugas</td>
                  </tr>
                )}
                {groupedTasks.map(([matter, matterTasks]) => {
                  const doneCount = matterTasks.filter((task) => task.status === 'Done').length;
                  const progress = matterTasks.length > 0 ? Math.round((doneCount / matterTasks.length) * 100) : 0;
                  const isCollapsed = collapsedMatters.has(matter);
                  return (
                    <Fragment key={matter}>
                      <tr className="bg-[#F5F2F2]/60 dark:bg-[#2B2A2A]/40 border-b border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10">
                        <td colSpan={6} className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => toggleMatter(matter)}
                            className="flex w-full flex-wrap items-center justify-between gap-3 px-2 py-1 text-left transition-colors hover:bg-[#2B2A2A]/5 dark:hover:bg-[#F5F2F2]/5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A7ACD]"
                            aria-expanded={!isCollapsed}
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <p className="text-[10px] font-black uppercase tracking-wider text-[#5A7ACD] truncate">{matter}</p>
                              <span className="text-[10px] font-semibold text-[#2B2A2A]/60 dark:text-[#F5F2F2]/60 whitespace-nowrap">
                                {doneCount}/{matterTasks.length} selesai
                              </span>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <div className="h-1.5 w-32 overflow-hidden rounded-full bg-[#5A7ACD]/15 dark:bg-[#F5F2F2]/10">
                                <div className="h-full rounded-full bg-[#5A7ACD] transition-all duration-300" style={{ width: `${progress}%` }} />
                              </div>
                              <span className="text-[10px] font-black text-[#5A7ACD] tabular-nums whitespace-nowrap">{progress}%</span>
                              <span className="text-[10px] font-black text-[#2B2A2A]/40 dark:text-[#F5F2F2]/40 transition-transform duration-200" style={{ transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)' }}>
                                {isCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                              </span>
                            </div>
                          </button>
                        </td>
                      </tr>
                      {!isCollapsed && matterTasks.map((task) => (
                        <tr key={task.id} className="transition-colors hover:bg-[#F5F2F2]/60 dark:hover:bg-[#2B2A2A]/40">
                          <td className="px-4 py-4">
                            <p className="font-semibold">{task.title}</p>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-black ${getPriorityColor(task.priority)}`}>
                              {getPriorityIcon(task.priority)} {task.priority}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`font-semibold ${getStatusColor(task.status)}`}>{task.status}</span>
                          </td>
                          <td className="px-4 py-4 font-medium">{task.assignee}</td>
                          <td className="px-4 py-4 font-medium tabular-nums">{task.dueDate}</td>
                          <td className="px-4 py-4 text-right pr-4">
                            <button
                              type="button"
                              onClick={() => handleTaskClick(task.id)}
                              className="font-semibold text-[#5A7ACD] transition-colors hover:text-[#FEB05D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A7ACD] dark:hover:text-[#FEB05D]"
                            >
                              Buka
                            </button>
                          </td>
                        </tr>
                      ))}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}