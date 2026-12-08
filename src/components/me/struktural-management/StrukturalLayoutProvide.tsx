"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface StrukturalLayoutProviderProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

export default function StructuralLayoutProvider({
  children,
  title = `Struktural & Manajemen`,
  description = " Atur struktur organisasi, peran, dan kewenangan pengguna agar alur kerja dan persetujuan lebih tertata.",
}: StrukturalLayoutProviderProps) {
  const pathname = usePathname();

  const tabs = [
  { name: "User", href: "/me/structural-management/user" },
  { name: "Roles", href: "/me/structural-management/roles" },
  { name: "Position", href: "/me/structural-management/position" },
  { name: "Groubs", href: "/me/structural-management/groubs" },
  {
    name: "Approvel",
    href: "/me/structural-management/approvel",
  },
  ];

  return (
    <div
      className="
        custom-scrollbar
        md:h-[calc(100dvh-6rem-1px)]
        md:overflow-y-auto
        bg-[#F5F2F2] dark:bg-[#2B2A2A]
        text-[#2B2A2A] dark:text-[#F5F2F2]
        transition-colors duration-300
      "
    >
      <div className="min-h-full p-6 md:p-10 flex flex-col">
        <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col space-y-6">
          {/* PAGE HEADER */}
          <header className="border-b pb-6 border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10">
            <h1 className="text-2xl font-black tracking-tight">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-white/60">
              {description}
            </p>
          </header>

          {/* HORIZONTAL TABS */}
          <nav
            aria-label="Navigasi Struktural dan Manajemen"
            className="flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10"
          >
            {tabs.map((tab) => {
              const isActive = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`pb-3 text-sm font-bold whitespace-nowrap border-b-2 transition-all ${
                    isActive
                      ? "border-[#5A7ACD] text-[#5A7ACD]"
                      : "border-transparent text-slate-600 dark:text-white/75 hover:text-[#5A7ACD] dark:hover:text-[#FEB05D]"
                  }`}
                >
                 {tab.name}
                {isActive && (
                  <span className="absolute bottom-0 left-0 h-0.5 w-full bg-[#5A7ACD]" />
                )}
                </Link>
              );
            })}
          </nav>

          {/* ACTIVE TAB CONTENT */}
          <main className="flex-1 flex flex-col">{children}</main>
        </div>
      </div>
    </div>
  );
}