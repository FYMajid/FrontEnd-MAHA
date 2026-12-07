"use client";

import React, { useState, useRef, useMemo } from "react";
import { Building2, Camera, ChevronDown } from "lucide-react";

interface BasicInfoData {
  name: string;
  address: string;
  province: string;
  city: string;
  postalCode: string;
  phoneNumber: string;
  email: string;
  logoUrl: string | null;
}

const initialData: BasicInfoData = {
  name: "(Mahasiswa hukum)",
  address: "",
  province: "",
  city: "",
  postalCode: "",
  phoneNumber: "",
  email: "",
  logoUrl: null,
};

// Opsi contoh untuk dropdown Province & City (bisa disesuaikan dengan data API Anda)
const PROVINCES: Record<string, string[]> = {
  "DKI Jakarta": [
    "Jakarta Pusat",
    "Jakarta Selatan",
    "Jakarta Timur",
    "Jakarta Barat",
    "Jakarta Utara",
  ],
  "Jawa Barat": ["Bandung", "Bekasi", "Bogor", "Depok", "Cimahi"],
  "Banten": ["Tangerang", "Tangerang Selatan", "Serang", "Cilegon"],
  "Jawa Timur": ["Surabaya", "Malang", "Sidoarjo"],
};

const COLORS = {
  bg: "bg-[#F5F2F2] dark:bg-[#2B2A2A]",
  text: "text-[#2B2A2A] dark:text-[#F5F2F2]",
  secondary: "text-slate-500 dark:text-white/60",
  inputBg: "bg-white/70 dark:bg-white/[0.04]",
  inputBorder:
    "border-[#2B2A2A]/15 dark:border-[#F5F2F2]/15 focus-within:border-[#5A7ACD] dark:focus-within:border-[#5A7ACD]",
};

export default function BasicInformationForm() {
  const [savedData, setSavedData] = useState<BasicInfoData>(initialData);
  const [formData, setFormData] = useState<BasicInfoData>(initialData);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mengecek apakah ada perubahan dibandingkan data tersimpan terakhir
  const hasChanges = useMemo(() => {
    return (
      formData.name !== savedData.name ||
      formData.address !== savedData.address ||
      formData.province !== savedData.province ||
      formData.city !== savedData.city ||
      formData.postalCode !== savedData.postalCode ||
      formData.phoneNumber !== savedData.phoneNumber ||
      formData.email !== savedData.email ||
      formData.logoUrl !== savedData.logoUrl
    );
  }, [formData, savedData]);

  const handleChange = (field: keyof BasicInfoData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
      // Reset city jika province berubah
      ...(field === "province" ? { city: "" } : {}),
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const previewUrl = URL.createObjectURL(file);
    setFormData((prev) => ({
      ...prev,
      logoUrl: previewUrl,
    }));
  };

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasChanges) return;

    setSavedData(formData);
    // Hubungkan dengan API / state management Anda di sini
  };

  const availableCities = formData.province
    ? PROVINCES[formData.province] || []
    : [];

  return (
    <div
      className={` w-full
        ${COLORS.bg} ${COLORS.text}
      `}
    >
      <form
        onSubmit={handleSaveChanges}
        className="max-w-5xl mx-auto space-y-6"
      >
        {/* HEADER SECTION */}
        <div className="space-y-1.5 border-b pb-5 border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10">
          <h1 className="text-lg font-bold tracking-tight">
            Basic Information
          </h1>
          <p className={`text-sm ${COLORS.secondary}`}>
            Enter your identity data such as full name and initials that will be
            used on Legal Plus.
          </p>
        </div>

        {/* LOGO UPLOADER */}
        <div className="pt-1">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleLogoUpload}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Upload Logo"
            className="
              group relative w-16 h-16 rounded-xl
              border-2 border-dashed border-[#5A7ACD]/50
              hover:border-[#5A7ACD]
              bg-[#5A7ACD]/5 hover:bg-[#5A7ACD]/10
              flex items-center justify-center
              overflow-hidden transition-all
            "
          >
            {formData.logoUrl ? (
              <>
                <img
                  src={formData.logoUrl}
                  alt="Uploaded Logo"
                  className="w-full h-full object-cover"
                />
                <div
                  className="
                    absolute inset-0 bg-[#2B2A2A]/60
                    opacity-0 group-hover:opacity-100
                    flex items-center justify-center
                    text-white transition-opacity
                  "
                >
                  <Camera size={18} />
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-[#5A7ACD] gap-1">
                <Building2 size={24} />
                <span className="text-[10px] font-semibold tracking-wide">
                  Logo
                </span>
              </div>
            )}
          </button>
        </div>

        {/* FORM FIELDS */}
        <div className="space-y-3.5">
          {/* NAME (Floating Label Style seperti gambar) */}
          <div
            className={`
              relative rounded-lg border px-4 py-2
              ${COLORS.inputBg} ${COLORS.inputBorder}
              transition-colors
            `}
          >
            <label
              htmlFor="name"
              className={`block text-[11px] font-medium ${COLORS.secondary}`}
            >
              Name
            </label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="Enter name"
              className="
                w-full bg-transparent text-sm font-medium
                outline-none mt-0.5
                placeholder:text-slate-400 dark:placeholder:text-white/40
              "
            />
          </div>

          {/* ADDRESS */}
          <div
            className={`
              rounded-lg border px-4 py-3.5
              ${COLORS.inputBg} ${COLORS.inputBorder}
              transition-colors
            `}
          >
            <input
              id="address"
              type="text"
              value={formData.address}
              onChange={(e) => handleChange("address", e.target.value)}
              placeholder="Address"
              aria-label="Address"
              className="
                w-full bg-transparent text-sm font-medium
                outline-none
                placeholder:text-slate-400 dark:placeholder:text-white/45
              "
            />
          </div>

          {/* PROVINCE */}
          <div
            className={`
              relative rounded-lg border
              ${COLORS.inputBg} ${COLORS.inputBorder}
              transition-colors
            `}
          >
            <select
              id="province"
              value={formData.province}
              onChange={(e) => handleChange("province", e.target.value)}
              aria-label="Province"
              className={`
                w-full appearance-none bg-transparent
                px-4 py-3.5 pr-10 text-sm font-medium outline-none cursor-pointer
                ${
                  formData.province
                    ? COLORS.text
                    : "text-slate-400 dark:text-white/45"
                }
              `}
            >
              <option value="" className="bg-[#F5F2F2] dark:bg-[#2B2A2A]">
                Province
              </option>
              {Object.keys(PROVINCES).map((prov) => (
                <option
                  key={prov}
                  value={prov}
                  className="bg-[#F5F2F2] dark:bg-[#2B2A2A] text-[#2B2A2A] dark:text-[#F5F2F2]"
                >
                  {prov}
                </option>
              ))}
            </select>
            <ChevronDown
              size={16}
              className={`
                pointer-events-none absolute right-4 top-1/2 -translate-y-1/2
                ${COLORS.secondary}
              `}
            />
          </div>

          {/* CITY & POSTAL CODE */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            {/* CITY */}
            <div
              className={`
                sm:col-span-10 relative rounded-lg border
                ${COLORS.inputBg} ${COLORS.inputBorder}
                transition-colors
              `}
            >
              <select
                id="city"
                value={formData.city}
                onChange={(e) => handleChange("city", e.target.value)}
                aria-label="City"
                className={`
                  w-full appearance-none bg-transparent
                  px-4 py-3.5 pr-10 text-sm font-medium outline-none cursor-pointer
                  ${
                    formData.city
                      ? COLORS.text
                      : "text-slate-400 dark:text-white/45"
                  }
                `}
              >
                <option value="" className="bg-[#F5F2F2] dark:bg-[#2B2A2A]">
                  City
                </option>
                {availableCities.map((city) => (
                  <option
                    key={city}
                    value={city}
                    className="bg-[#F5F2F2] dark:bg-[#2B2A2A] text-[#2B2A2A] dark:text-[#F5F2F2]"
                  >
                    {city}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className={`
                  pointer-events-none absolute right-4 top-1/2 -translate-y-1/2
                  ${COLORS.secondary}
                `}
              />
            </div>

            {/* POSTAL CODE */}
            <div
              className={`
                sm:col-span-2 rounded-lg border px-4 py-3.5
                ${COLORS.inputBg} ${COLORS.inputBorder}
                transition-colors
              `}
            >
              <input
                id="postalCode"
                type="text"
                inputMode="numeric"
                value={formData.postalCode}
                onChange={(e) => handleChange("postalCode", e.target.value)}
                placeholder="Postal Code"
                aria-label="Postal Code"
                className="
                  w-full bg-transparent text-sm font-medium
                  outline-none
                  placeholder:text-slate-400 dark:placeholder:text-white/45
                "
              />
            </div>
          </div>

          {/* PHONE NUMBER (+62 dengan bendera Indonesia) */}
          <div
            className={`
              relative rounded-lg border px-4 py-2
              ${COLORS.inputBg} ${COLORS.inputBorder}
              transition-colors
            `}
          >
            <label
              htmlFor="phoneNumber"
              className={`block text-[11px] font-medium ${COLORS.secondary}`}
            >
              Phone Number
            </label>
            <div className="flex items-center gap-2.5 mt-0.5">
              {/* Bendera Indonesia SVG */}
              <span
                className="inline-flex w-5 h-3.5 rounded-[2px] overflow-hidden border border-black/15 dark:border-white/15 flex-shrink-0"
                aria-hidden="true"
              >
                <svg viewBox="0 0 3 2" className="w-full h-full">
                  <rect width="3" height="1" y="0" fill="#CE1126" />
                  <rect width="3" height="1" y="1" fill="#FFFFFF" />
                </svg>
              </span>

              <span className="text-sm font-semibold select-none">+62</span>

              <input
                id="phoneNumber"
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => handleChange("phoneNumber", e.target.value)}
                placeholder="812-3456-7890"
                className="
                  w-full bg-transparent text-sm font-medium
                  outline-none
                  placeholder:text-slate-400 dark:placeholder:text-white/35
                "
              />
            </div>
          </div>

          {/* EMAIL */}
          <div
            className={`
              rounded-lg border px-4 py-3.5
              ${COLORS.inputBg} ${COLORS.inputBorder}
              transition-colors
            `}
          >
            <input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="Email"
              aria-label="Email"
              className="
                w-full bg-transparent text-sm font-medium
                outline-none
                placeholder:text-slate-400 dark:placeholder:text-white/45
              "
            />
          </div>
        </div>

        {/* SUBMIT BUTTON (Menyala saat hasChanges === true) */}
        <div className="pt-8 flex justify-end">
          <button
            type="submit"
            disabled={!hasChanges}
            className={`
              px-5 py-2.5 rounded-lg text-sm font-bold
              transition-all duration-200
              ${
                hasChanges
                  ? "bg-[#5A7ACD] hover:bg-[#FEB05D] text-white hover:text-[#2B2A2A] shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
                  : "bg-[#5A7ACD]/30 dark:bg-[#5A7ACD]/25 text-white/50 dark:text-white/35 cursor-not-allowed"
              }
            `}
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}