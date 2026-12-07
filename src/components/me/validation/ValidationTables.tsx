"use client";

import { useMemo, useState } from 'react';
import { Search, ArrowUpDown, LayoutTemplate, Trash2 } from 'lucide-react';
import { ValidationItem, ValidationType } from '@/types/ValidationTypes';
import AddValidationModal from './AddValidationModal';

interface ValidationTableProps {
  type: ValidationType;
  items: ValidationItem[];
  onAdd: (data: { title: string; file: File; previewUrl: string }) => void;
  onDelete?: (id: string) => void;
}

export default function ValidationTable({
  type,
  items,
  onAdd,
  onDelete,
}: ValidationTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const config = {
    signature: {
      searchPlaceholder: 'Search company signature',
      addButtonLabel: 'Add signature',
      columnHeader: 'Signature Name',
      emptyTitle: 'No signature found',
    },
    stamp: {
      searchPlaceholder: 'Search company stamp',
      addButtonLabel: 'Add stamp',
      columnHeader: 'Company Stamp',
      emptyTitle: 'No stamp found',
    },
  }[type];

  const filteredAndSortedItems = useMemo(() => {
    return items
      .filter((item) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) =>
        sortAsc
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title)
      );
  }, [items, searchTerm, sortAsc]);

  return (
    <div className="space-y-5">
      {/* Toolbar: Search & Add Button */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">{config.searchPlaceholder}</span>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#2B2A2A]/40 dark:text-[#F5F2F2]/40"
            size={16}
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder={config.searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[#2B2A2A]/10 bg-white pl-11 pr-4 text-sm font-semibold outline-none transition-colors placeholder:text-[#2B2A2A]/40 focus:border-[#5A7ACD] dark:border-[#F5F2F2]/10 dark:bg-[#333232] dark:placeholder:text-[#F5F2F2]/40"
          />
        </label>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex min-h-11 items-center justify-center rounded-xl bg-[#5A7ACD] px-5 text-xs font-black text-[#F5F2F2] transition-colors hover:bg-[#FEB05D] hover:text-[#2B2A2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A7ACD]"
        >
          {config.addButtonLabel}
        </button>
      </div>

      {/* Table Container */}
      <div className="overflow-hidden rounded-2xl border border-[#2B2A2A]/10 bg-white dark:border-[#F5F2F2]/10 dark:bg-[#333232]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#2B2A2A]/10 bg-[#F5F2F2]/60 dark:border-[#F5F2F2]/10 dark:bg-[#2B2A2A]/40">
            <tr>
              <th className="px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => setSortAsc((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-black tracking-wide text-[#2B2A2A] dark:text-[#F5F2F2]"
                >
                  {config.columnHeader}
                  <ArrowUpDown size={14} className="text-[#2B2A2A]/50 dark:text-[#F5F2F2]/50" />
                </button>
              </th>
              <th className="px-5 py-3.5 text-right text-xs font-black tracking-wide text-[#2B2A2A] dark:text-[#F5F2F2]">
                Preview
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#2B2A2A]/5 dark:divide-[#F5F2F2]/10">
            {filteredAndSortedItems.length === 0 ? (
              <tr>
                <td colSpan={2} className="px-5 py-16 text-center">
                  <div className="mx-auto flex max-w-xs flex-col items-center justify-center">
                    <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F2F2] text-[#5A7ACD] dark:bg-[#2B2A2A]">
                      <LayoutTemplate size={32} />
                    </div>
                    <p className="text-base font-black text-[#2B2A2A] dark:text-[#F5F2F2]">
                      {config.emptyTitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(true)}
                      className="mt-1 text-xs font-semibold text-[#2B2A2A]/50 transition-colors hover:text-[#5A7ACD] dark:text-[#F5F2F2]/50 dark:hover:text-[#FEB05D]"
                    >
                      {config.addButtonLabel}
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              filteredAndSortedItems.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-[#F5F2F2]/60 dark:hover:bg-[#2B2A2A]/40"
                >
                  <td className="px-5 py-4 font-semibold">{item.title}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-4">
                      <img
                        src={item.fileUrl}
                        alt={item.title}
                        className="h-10 w-24 rounded-md border border-[#2B2A2A]/10 bg-white p-1 object-contain"
                      />
                      {onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(item.id)}
                          className="text-[#2B2A2A]/40 transition-colors hover:text-red-500 dark:text-[#F5F2F2]/40 dark:hover:text-red-400"
                          title="Hapus"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Modal Terpisah */}
      <AddValidationModal
        isOpen={isModalOpen}
        type={type}
        onClose={() => setIsModalOpen(false)}
        onConfirm={onAdd}
      />
    </div>
  );
}