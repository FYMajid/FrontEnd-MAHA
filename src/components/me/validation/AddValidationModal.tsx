"use client";

import { useState, useRef, DragEvent, ChangeEvent, FormEvent } from 'react';
import { Building2, Upload, X, FileImage } from 'lucide-react';
import { ValidationType } from '@/types/ValidationTypes';

interface AddValidationModalProps {
  isOpen: boolean;
  type: ValidationType;
  onClose: () => void;
  onConfirm: (data: { title: string; file: File; previewUrl: string }) => void;
}

export default function AddValidationModal({
  isOpen,
  type,
  onClose,
  onConfirm,
}: AddValidationModalProps) {
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const modalTitle = type === 'signature' ? 'Add Signature' : 'Add Stamp';

  const handleFileSelect = (selectedFile: File) => {
    setError('');
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('Ukuran file maksimal adalah 5MB.');
      return;
    }
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const resetAndClose = () => {
    setTitle('');
    setFile(null);
    setPreviewUrl('');
    setError('');
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title wajib diisi.');
      return;
    }
    if (!file) {
      setError('Silakan unggah file terlebih dahulu.');
      return;
    }

    onConfirm({ title: title.trim(), file, previewUrl });
    resetAndClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs transition-opacity"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-validation-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#2B2A2A]/10 bg-white p-6 text-[#2B2A2A] shadow-2xl dark:border-[#F5F2F2]/10 dark:bg-[#2B2A2A] dark:text-[#F5F2F2]">
        {/* Header Modal */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-[#5A7ACD]">
            <Building2 size={22} aria-hidden="true" />
            <h2 id="modal-validation-title" className="text-xl font-black tracking-tight">
              {modalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-lg p-1.5 text-[#2B2A2A]/50 transition-colors hover:bg-[#F5F2F2] hover:text-[#2B2A2A] dark:text-[#F5F2F2]/50 dark:hover:bg-[#333232] dark:hover:text-[#F5F2F2]"
            aria-label="Tutup modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Input Title (Floating label style seperti gambar) */}
          <div className="rounded-xl border-2 border-[#5A7ACD] bg-[#F5F2F2]/40 px-4 py-2.5 transition-colors dark:bg-[#333232]">
            <label
              htmlFor="validation-title"
              className="block text-[11px] font-bold text-[#2B2A2A]/60 dark:text-[#F5F2F2]/60"
            >
              Title
            </label>
            <input
              id="validation-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === 'signature' ? 'Contoh: Tanda Tangan Direktur' : 'Contoh: Stempel Perusahaan'}
              className="mt-0.5 w-full bg-transparent text-sm font-semibold outline-none placeholder:text-[#2B2A2A]/30 dark:placeholder:text-[#F5F2F2]/30"
              autoFocus
            />
          </div>

          {/* Upload File Section */}
          <div>
            <p className="mb-2.5 text-sm font-bold text-[#5A7ACD]">Upload File</p>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? 'border-[#5A7ACD] bg-[#5A7ACD]/10'
                  : 'border-[#2B2A2A]/20 bg-[#F5F2F2]/30 hover:border-[#5A7ACD] dark:border-[#F5F2F2]/20 dark:bg-[#333232]/50 dark:hover:border-[#5A7ACD]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml"
                onChange={handleInputChange}
                className="hidden"
              />

              {file ? (
                <div className="flex flex-col items-center gap-2">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-h-24 rounded-lg border border-[#2B2A2A]/10 bg-white p-2 object-contain"
                    />
                  ) : (
                    <FileImage size={32} className="text-[#5A7ACD]" />
                  )}
                  <p className="text-sm font-bold">{file.name}</p>
                  <span className="text-xs text-[#5A7ACD] underline">Klik untuk ganti file</span>
                </div>
              ) : (
                <>
                  <Upload size={28} className="mb-3 text-[#2B2A2A]/70 dark:text-[#F5F2F2]/80" />
                  <p className="text-sm font-semibold text-[#2B2A2A]/70 dark:text-[#F5F2F2]/70">
                    Select or drag and drop your files here
                  </p>
                  <p className="mt-1 text-xs text-[#2B2A2A]/50 dark:text-[#F5F2F2]/50">
                    (Up to 5MB)
                  </p>
                </>
              )}
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-red-500">{error}</p>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={resetAndClose}
              className="min-h-11 rounded-xl border border-[#2B2A2A]/20 bg-transparent px-4 text-sm font-bold transition-colors hover:bg-[#F5F2F2] dark:border-[#F5F2F2]/30 dark:hover:bg-[#333232]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-[#5A7ACD] px-4 text-sm font-black text-[#F5F2F2] transition-colors hover:bg-[#FEB05D] hover:text-[#2B2A2A]"
            >
              Confirm
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}