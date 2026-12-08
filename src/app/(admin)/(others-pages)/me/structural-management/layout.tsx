import React from "react";
import StructuralLayoutProvider from "@/components/me/struktural-management/StrukturalLayoutProvide";

export default function  StructuralLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StructuralLayoutProvider>
      {children}
    </StructuralLayoutProvider>
  );
}