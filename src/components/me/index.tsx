"use client";

import React, { useState } from "react";
import {
  User,
  Briefcase,
  MapPin,
  Edit2,
  Save,
  X,
  Camera,
  Settings,
  LogOut,
} from "lucide-react";

interface ProfileData {
  firstName: string;
  lastName: string;
  initials: string;
  position: string;
  hourlyRate: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
}

const initialProfileData: ProfileData = {
  firstName: "Aufa",
  lastName: "Hajran",
  initials: "A.H",
  position: "Senior Associate",
  hourlyRate: "Rp 100.000,00",
  email: "aufa.hajran@legal.com",
  phone: "+62 812-3456-7890",
  address: "Jl. Sudirman No. 123",
  city: "Jakarta",
  province: "DKI Jakarta",
};

const COLORS = {
  bg: "bg-[#F5F2F2] dark:bg-[#2B2A2A]",
  text: "text-[#2B2A2A] dark:text-[#F5F2F2]",
  secondary: "text-slate-500 dark:text-white/60",
  primary: "bg-[#5A7ACD]",
  secondaryBtn: "bg-[#FEB05D]",
  input: "bg-[#F5F2F2] dark:bg-[#2B2A2A]",
};

// BUTTON
interface ButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  variant?: "primary" | "success" | "danger" | "secondary";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  onClick,
  children,
  variant = "primary",
  size = "md",
  className = "",
}) => {
  const variants = {
    primary:
      "bg-[#5A7ACD] hover:bg-[#FEB05D] text-white hover:text-[#2B2A2A]",
    success: "bg-emerald-500 hover:bg-emerald-600 text-white",
    danger: "bg-red-600 hover:bg-red-700 text-white",
    secondary: "bg-slate-400 hover:bg-slate-500 text-white",
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        ${variants[variant]}
        ${sizes[size]}
        font-bold flex items-center gap-2
        transition-all shadow-md hover:shadow-lg
        active:scale-95 rounded-lg
        ${className}
      `}
    >
      {children}
    </button>
  );
};

// TOGGLE SETTING
interface ToggleSettingProps {
  label: string;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
}

const ToggleSetting: React.FC<ToggleSettingProps> = ({
  label,
  defaultChecked = false,
  onChange,
}) => {
  const [isChecked, setIsChecked] = useState(defaultChecked);

  const handleToggle = () => {
    const newState = !isChecked;
    setIsChecked(newState);
    onChange?.(newState);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      role="switch"
      aria-checked={isChecked}
      className="
        w-full flex items-center justify-between
        p-3 bg-white/50 dark:bg-black/20
        rounded-lg hover:bg-white/70
        dark:hover:bg-black/30
        transition-colors text-left
      "
    >
      <span className="text-sm font-semibold text-[#2B2A2A] dark:text-[#F5F2F2]">
        {label}
      </span>

      <span
        className={`
          w-12 h-6 rounded-full flex items-center px-1
          transition-all
          ${
            isChecked
              ? "bg-[#5A7ACD]"
              : "bg-slate-300 dark:bg-slate-600"
          }
        `}
      >
        <span
          className={`
            w-5 h-5 bg-white rounded-full transition-all
            ${isChecked ? "ml-auto" : ""}
          `}
        />
      </span>
    </button>
  );
};

// INFO ROW
interface InfoRowProps {
  label: string;
  value: string;
  editable?: boolean;
  field?: keyof ProfileData;
  isEditing?: boolean;
  editData?: ProfileData;
  onInputChange?: (
    field: keyof ProfileData,
    value: string
  ) => void;
}

const InfoRow: React.FC<InfoRowProps> = ({
  label,
  value,
  editable = false,
  field,
  isEditing,
  editData,
  onInputChange,
}) => {
  const inputId = field
    ? `${field}-input`
    : label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="mb-6 last:mb-0">
      <label
        htmlFor={inputId}
        className="
          text-xs font-black uppercase
          tracking-[0.2em] text-slate-400
          dark:text-white/50 block mb-1
        "
      >
        {label}
      </label>

      {isEditing && editable && field && editData && onInputChange ? (
        <input
          id={inputId}
          type="text"
          value={editData[field]}
          onChange={(e) =>
            onInputChange(field, e.target.value)
          }
          className={`
            w-full ${COLORS.input}
            border border-[#5A7ACD]/30
            rounded-lg px-4 py-2.5 text-sm
            font-semibold ${COLORS.text}
            focus:ring-2 focus:ring-[#5A7ACD]
            outline-none transition-all
          `}
        />
      ) : (
        <div
          className={`
            ${COLORS.text} font-semibold
            px-4 py-2.5 bg-white/50
            dark:bg-black/20 rounded-lg
          `}
        >
          {value}
        </div>
      )}
    </div>
  );
};

// SECTION
interface SectionProps {
  title: string;
  icon: React.ElementType;
  description: string;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({
  title,
  icon: Icon,
  description,
  children,
}) => (
  <section
    className="
      space-y-3 border-b pb-6
      border-[#2B2A2A]/5
      dark:border-[#F5F2F2]/5
      last:border-0 last:pb-0
    "
  >
    <div className="flex items-center gap-2.5">
      <div className="p-1.5 bg-[#5A7ACD]/10 rounded-lg text-[#5A7ACD]">
        <Icon size={18} />
      </div>

      <h2
        className={`text-sm font-black uppercase tracking-tight ${COLORS.text}`}
      >
        {title}
      </h2>
    </div>

    <p className={`text-sm ${COLORS.secondary}`}>
      {description}
    </p>

    {children}
  </section>
);

// FORM CARD
const FormCard: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => <div className="space-y-4">{children}</div>;

// MAIN COMPONENT
export default function MePageContent() {
  const [isEditing, setIsEditing] = useState(false);

  const [profileData, setProfileData] =
    useState<ProfileData>(initialProfileData);

  const [editData, setEditData] =
    useState<ProfileData>(initialProfileData);

  const handleEditClick = () => {
    setEditData(profileData);
    setIsEditing(true);
  };

  const handleSave = () => {
    setProfileData(editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData(profileData);
    setIsEditing(false);
  };

  const handleInputChange = (
    field: keyof ProfileData,
    value: string
  ) => {
    setEditData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleLogout = () => {
    if (
      window.confirm(
        "Yakin ingin logout dari semua perangkat?"
      )
    ) {
      alert("Hubungkan fungsi ini dengan autentikasi aplikasi Anda.");
    }
  };

  return (
    <div
      className={`
        custom-scrollbar
        md:h-[calc(100dvh-6rem-1px)]
        md:overflow-y-auto
        ${COLORS.bg}
        ${COLORS.text}
        transition-colors duration-300
      `}
    >
      <div className="min-h-full p-6 md:p-10">
        <div className="max-w-5xl mx-auto space-y-10">

          {/* HEADER PROFIL */}
          <div
            className="
              border-b pb-8
              border-[#2B2A2A]/5
              dark:border-[#F5F2F2]/5
              flex flex-col md:flex-row
              items-start md:items-center gap-8
            "
          >
            <div className="relative flex-shrink-0">
              <div
                className="
                  w-20 h-20 bg-[#5A7ACD]
                  rounded-xl flex items-center
                  justify-center text-white
                  font-black text-4xl shadow-lg
                  shadow-[#5A7ACD]/30
                "
              >
                {profileData.initials}
              </div>

              <button
                type="button"
                aria-label="Ubah foto profil"
                className="
                  absolute bottom-0 right-0
                  bg-[#FEB05D] hover:bg-[#5A7ACD]
                  p-2 rounded-lg text-white
                  transition-all shadow-md
                "
              >
                <Camera size={14} />
              </button>
            </div>

            <div className="flex-1 flex flex-col gap-2">
              <div className="flex flex-wrap items-baseline gap-3">
                <h1
                  className={`
                    text-3xl font-black
                    tracking-tight ${COLORS.text}
                  `}
                >
                  {profileData.firstName}{" "}
                  {profileData.lastName}
                </h1>

                <span className="text-sm font-bold text-[#5A7ACD] uppercase tracking-tight">
                  {profileData.position}
                </span>
              </div>

              <p className={`text-sm ${COLORS.secondary}`}>
                Profil informasi profesional Anda untuk Legal Plus
              </p>
            </div>

            <div className="flex gap-2 flex-wrap items-end">
              {!isEditing ? (
                <Button
                  onClick={handleEditClick}
                  variant="primary"
                  size="sm"
                >
                  <Edit2 size={16} />
                  Edit
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handleSave}
                    variant="success"
                    size="sm"
                  >
                    <Save size={16} />
                    Save
                  </Button>

                  <Button
                    onClick={handleCancel}
                    variant="secondary"
                    size="sm"
                  >
                    <X size={16} />
                    Cancel
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="space-y-8">

            {/* INFORMASI DASAR */}
            <Section
              title="Informasi Dasar"
              icon={User}
              description="Masukkan data identitas Anda seperti nama lengkap dan inisial yang akan digunakan pada Legal Plus."
            >
              <FormCard>
                <InfoRow
                  label="Nama Depan"
                  value={profileData.firstName}
                  editable
                  field="firstName"
                  isEditing={isEditing}
                  editData={editData}
                  onInputChange={handleInputChange}
                />

                <InfoRow
                  label="Nama Belakang"
                  value={profileData.lastName}
                  editable
                  field="lastName"
                  isEditing={isEditing}
                  editData={editData}
                  onInputChange={handleInputChange}
                />

                <InfoRow
                  label="Inisial"
                  value={profileData.initials}
                  editable
                  field="initials"
                  isEditing={isEditing}
                  editData={editData}
                  onInputChange={handleInputChange}
                />
              </FormCard>
            </Section>

            {/* DETAIL PRAKTEK */}
            <Section
              title="Detail Praktek"
              icon={Briefcase}
              description="Kelola informasi praktik profesional Anda, termasuk jabatan dan struktur tarif yang berlaku."
            >
              <FormCard>
                <InfoRow
                  label="Jabatan"
                  value={profileData.position}
                  editable
                  field="position"
                  isEditing={isEditing}
                  editData={editData}
                  onInputChange={handleInputChange}
                />

                <InfoRow
                  label="Biaya Per Jam"
                  value={profileData.hourlyRate}
                  editable
                  field="hourlyRate"
                  isEditing={isEditing}
                  editData={editData}
                  onInputChange={handleInputChange}
                />
              </FormCard>
            </Section>

            {/* INFORMASI PERSONAL */}
            <Section
              title="Informasi Personal"
              icon={MapPin}
              description="Tambahkan detail kontak dan alamat pribadi agar klien dan tim dapat menghubungi Anda dengan mudah."
            >
              <FormCard>
                <InfoRow
                  label="Nomor Telepon"
                  value={profileData.phone}
                  editable
                  field="phone"
                  isEditing={isEditing}
                  editData={editData}
                  onInputChange={handleInputChange}
                />

                <InfoRow
                  label="Email"
                  value={profileData.email}
                  editable
                  field="email"
                  isEditing={isEditing}
                  editData={editData}
                  onInputChange={handleInputChange}
                />

                <InfoRow
                  label="Provinsi"
                  value={profileData.province}
                  editable
                  field="province"
                  isEditing={isEditing}
                  editData={editData}
                  onInputChange={handleInputChange}
                />

                <InfoRow
                  label="Kota"
                  value={profileData.city}
                  editable
                  field="city"
                  isEditing={isEditing}
                  editData={editData}
                  onInputChange={handleInputChange}
                />

                <InfoRow
                  label="Alamat"
                  value={profileData.address}
                  editable
                  field="address"
                  isEditing={isEditing}
                  editData={editData}
                  onInputChange={handleInputChange}
                />
              </FormCard>
            </Section>

            {/* PREFERENSI AKUN */}
            <Section
              title="Preferensi Akun"
              icon={Settings}
              description="Atur pengaturan keamanan dan notifikasi akun Anda."
            >
              <FormCard>
                <ToggleSetting
                  label="Two-Factor Authentication"
                  defaultChecked
                />

                <ToggleSetting
                  label="Notifikasi Email"
                  defaultChecked={false}
                />
              </FormCard>
            </Section>
          </div>
        </div>
      </div>
    </div>
  );
}