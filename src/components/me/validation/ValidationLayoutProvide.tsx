"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

interface ValidationLayoutProviderProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

export default function ValidationLayoutProvider({
  children,
  title = "Validation",
  description = "Customize your basic account settings so Legal Plus looks and works the way you do.",
}: ValidationLayoutProviderProps) {
  const pathname = usePathname();

  const tabs = [
    { name: "Signatures", href: "/me/validation/signatures" },
    { name: "Stamps", href: "/me/validation/stamps" },
  ];

  return (
    <div className="bg-[#F5F2F2] text-[#2B2A2A] transition-colors duration-300 dark:bg-[#2B2A2A] dark:text-[#F5F2F2]">
      <section className="mx-auto max-w-[1600px] rounded-lg dark:bg-[#2B2A2A]">
        {/* Header Section */}
        <header className="border-b border-[#2B2A2A]/10 pb-5 dark:border-[#F5F2F2]/10">
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[#2B2A2A]/60 dark:text-[#F5F2F2]/60">
            {description}
          </p>
        </header>

        {/* Nested Navigation Tabs */}
        <nav
          aria-label="Validation tabs"
          className="mt-4 flex gap-6 border-b border-[#2B2A2A]/10 dark:border-[#F5F2F2]/10"
        >
          {tabs.map((tab) => {
            const isActive = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`relative pb-3 text-sm font-bold transition-colors ${
                  isActive
                    ? "text-[#5A7ACD]"
                    : "text-[#2B2A2A]/60 hover:text-[#2B2A2A] dark:text-[#F5F2F2]/60 dark:hover:text-[#F5F2F2]"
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

        {/* Nested Page Content */}
        <div className="pt-6">{children}</div>
      </section>
    </div>
  );
}