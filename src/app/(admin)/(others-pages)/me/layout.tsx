"use client";

import React from "react";
import ProfileSidebar from "@/components/me/ProfileSidebar";

export default function MeLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProfileSidebar userName="Aufa Hajran" initials="A.H">
      {children}
    </ProfileSidebar>
  );
}