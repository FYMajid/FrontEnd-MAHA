"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, Loader2, Upload, X } from "lucide-react";
import { contactService, Contact } from "@/services/contacts";
import { matterService, MatterItem } from "@/services/matters";
import type { DocumentItem, DocumentType } from "@/services/documents";

const initialFormState = {
  contactId: "",
  matterId: "",
  name: "",
  physicalLocation: "",
  hyperlink: "",
  description: "",
};

const normalizeValue = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const fieldBase =
  "w-full rounded-2xl bg-white/10 dark:bg-dark/10 text-black dark:text-white border border-black dark:border-white px-5 py-4 text-sm placeholder:text-black/40 dark:placeholder:text-white/40 outline-none focus:border-[#FEB05D] focus:ring-2 focus:ring-[#FEB05D]/20 transition-all";
const inputClassName = fieldBase;
const textareaClassName = `${fieldBase} min-h-[140px]`;
const selectClassName = `${fieldBase} appearance-none pr-11 cursor-pointer`;

const labelStyle =
  "text-sm font-semibold text-black dark:text-white";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A7ACD] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F2F2] dark:focus-visible:ring-offset-[#2B2A2A]";

interface AddDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (values: typeof initialFormState, file: File | null) => Promise<void>;
  modalType: "File" | "Folder";
  currentFolder: DocumentItem | null;
  editingDocument: DocumentItem | null;
  contacts: Contact[];
  matters: MatterItem[];
  isReferenceLoading: boolean;
  referenceError: string | null;
}

export default function AddDocumentModal({
  isOpen,
  onClose,
  onSave,
  modalType,
  currentFolder,
  editingDocument,
  contacts,
  matters,
  isReferenceLoading,
  referenceError,
}: AddDocumentModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState(initialFormState);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const availableMatters = matters.filter(
    (matter) => !form.contactId || matter.clientId === form.contactId,
  );

  // Sync form with editing document or current folder context
  useEffect(() => {
    if (editingDocument) {
      setForm({
        contactId: editingDocument.contactId ?? "",
        matterId: editingDocument.matterId ?? "",
        name: editingDocument.name ?? "",
        physicalLocation: editingDocument.physicalLocation ?? "",
        hyperlink: editingDocument.hyperlink ?? "",
        description: editingDocument.description ?? "",
      });
      setSelectedFile(null);
      setSelectedFileName(null);
    } else {
      setForm({
        ...initialFormState,
        contactId: currentFolder?.contactId ?? "",
        matterId: currentFolder?.matterId ?? "",
      });
      setSelectedFile(null);
      setSelectedFileName(null);
    }
    setFormError(null);
  }, [editingDocument, currentFolder, modalType]);

  // Reset matterId when contactId changes and matter is no longer valid
  useEffect(() => {
    if (!form.matterId) return;
    const isValid = availableMatters.some((matter) => matter.id === form.matterId);
    if (!isValid) {
      setForm((prev) => ({ ...prev, matterId: "" }));
    }
  }, [availableMatters, form.matterId]);

  // Lock body scroll and handle Escape key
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

  // Focus trap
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

  // Focus first field on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
      }, 0);
    }
  }, [isOpen]);

  const handleClose = () => {
    setForm(initialFormState);
    setSelectedFile(null);
    setSelectedFileName(null);
    setFormError(null);
    onClose();
  };

  const handleSave = async () => {
  setFormError(null);

  const name = normalizeValue(form.name);

  if (!name) {
    setFormError("Nama dokumen wajib diisi.");
    return;
  }

  setIsSaving(true);

  try {
    const values = {
      ...form,
      name,
      physicalLocation: form.physicalLocation.trim(),
      hyperlink: form.hyperlink.trim(),
      description: form.description.trim(),
    };

    await onSave(values, selectedFile);
  } catch (error) {
    console.error("Error saving document:", error);

    setFormError(
      editingDocument
        ? "Gagal memperbarui dokumen. Coba lagi."
        : "Gagal menyimpan dokumen. Coba lagi.",
    );
  } finally {
    setIsSaving(false);
  }
};

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0E0E0E]/70 backdrop-blur-md p-4"
      onClick={handleClose}
    >
      <div
        ref={panelRef}
        onKeyDown={handlePanelKeyDown}
        onClick={(e) => e.stopPropagation()}
        className="bg-[#F5F2F2] dark:bg-[#2B2A2A] text-[#2B2A2A] dark:text-[#F5F2F2] w-full max-w-xl rounded-[2.5rem] border border-white/10 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
      >
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-[#5A7ACD]">
              {modalType === "File" ? (
                <Upload size={26} aria-hidden="true" />
              ) : (
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                </svg>
              )}
            </div>
            <div>
              <h2
                className="text-xl font-black tracking-tight text-[#5A7ACD]"
                data-autofocus
              >
                {editingDocument ? `Edit ${modalType}` : `Add ${modalType}`}
              </h2>
              {currentFolder && !editingDocument && (
                <p className="text-[10px] font-black uppercase tracking-widest opacity-50 mt-1">
                  Folder: {currentFolder.name}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className={`p-2 hover:bg-white/10 rounded-full transition-all ${focusRing}`}
            aria-label="Close modal"
          >
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          <div className="relative">
            <label htmlFor="document-contact" className={labelStyle}>
              Contact
            </label>
            <select
              id="document-contact"
              value={form.contactId}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, contactId: e.target.value }))
              }
              disabled={isReferenceLoading}
              className={selectClassName}
            >
              <option value="">
                {isReferenceLoading ? "Loading contact..." : "Contact"}
              </option>
              {contacts.map((contact) => (
                <option key={contact.id} value={contact.id}>
                  {contact.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="absolute right-5 top-1/2 -translate-y-1/2 text-black/50 dark:text-white/50 pointer-events-none"
              size={18}
              aria-hidden="true"
            />
          </div>

          <div className="relative">
            <label htmlFor="document-matter" className={labelStyle}>
              Matter
            </label>
            <select
              id="document-matter"
              value={form.matterId}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, matterId: e.target.value }))
              }
              disabled={isReferenceLoading}
              className={selectClassName}
            >
              <option value="">
                {isReferenceLoading ? "Loading matter..." : "Matter"}
              </option>
              {availableMatters.length === 0 && !isReferenceLoading ? (
                <option value="" disabled>
                  {form.contactId
                    ? "Matter untuk kontak ini tidak ditemukan"
                    : "Belum ada matter"}
                </option>
              ) : (
                availableMatters.map((matter) => (
                  <option key={matter.id} value={matter.id}>
                    {matter.caseArea}
                    {matter.caseType ? ` - ${matter.caseType}` : ""}
                  </option>
                ))
              )}
            </select>
            <ChevronDown
              className="absolute right-5 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none"
              size={18}
              aria-hidden="true"
            />
          </div>

          <div>
            <label
              htmlFor="document-name"
              className={labelStyle}
            >
              {modalType === "File" ? "File Name" : "Folder Name"}
            </label>
            <input
              id="document-name"
              type="text"
              placeholder={modalType === "File" ? "File Name" : "Folder Name"}
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              className={inputClassName}
              data-autofocus
            />
          </div>

          <div>
            <label htmlFor="document-physical-location" className={labelStyle}>
              Physical Location
            </label>
            <input
              id="document-physical-location"
              type="text"
              placeholder="Physical Location"
              value={form.physicalLocation}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, physicalLocation: e.target.value }))
              }
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="document-hyperlink" className={labelStyle}>
              Hyperlink
            </label>
            <input
              id="document-hyperlink"
              type="text"
              placeholder="Hyperlink"
              value={form.hyperlink}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, hyperlink: e.target.value }))
              }
              className={inputClassName}
            />
          </div>

          <div>
            <label htmlFor="document-description" className={labelStyle}>
              Description
            </label>
            <textarea
              id="document-description"
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              className={textareaClassName}
            />
          </div>

          {modalType === "File" && !editingDocument && (
            <div className="pt-2 space-y-3">
              <label className={labelStyle}>Upload File</label>
              <label
                htmlFor="file-upload-input"
                className="border-2 border-dashed bg-white/10 dark:bg-dark/10 rounded-[2rem] p-8 flex flex-col items-center justify-center border-black dark:border-white hover:border-[#FEB05D] transition-all cursor-pointer"
              >
                <div className="mb-3 text-black dark:text-white">
                  <Upload size={28} aria-hidden="true" />
                </div>
                <p className="text-sm text-black dark:text-white">
                  Select or drag and drop your files here
                </p>
                <p className="text-xs text-black dark:text-white">(Up to 5GB)</p>
                {selectedFileName && (
                  <p className="text-xs text-black dark:text-white mt-2">
                    {selectedFileName}
                  </p>
                )}
                <input
                  id="file-upload-input"
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={(event) => {
                    const selected = event.target.files?.[0];
                    const fileName = selected?.name ?? null;
                    setSelectedFileName(fileName);
                    setSelectedFile(selected ?? null);

                    if (fileName && !form.name.trim()) {
                      setForm((prev) => ({ ...prev, name: fileName }));
                    }
                  }}
                />
              </label>
            </div>
          )}

          {referenceError && <p className="text-xs text-red-400">{referenceError}</p>}
          {formError && <p className="text-xs text-red-400">{formError}</p>}
        </div>

        <div className="p-6 border-t border-white/10 flex justify-end items-center gap-6">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className={`text-sm font-semibold text-black dark:text-white hover:text-[#FEB05D] transition-all disabled:opacity-50 ${focusRing}`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className={`px-10 py-3 bg-[#5A7ACD] hover:bg-[#FEB05D] text-[#0E0E0E] font-black rounded-2xl transition-all text-xs uppercase tracking-[0.2em] shadow-xl shadow-[#4DB6AC]/20 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed ${focusRing}`}
          >
            {isSaving
              ? editingDocument
                ? "Updating..."
                : "Saving..."
              : editingDocument
                ? "Update"
                : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}