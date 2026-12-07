import React from "react";
import ValidationLayoutProvider from "@/components/me/validation/ValidationLayoutProvide";

export default function ValidationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ValidationLayoutProvider>
      {children}
    </ValidationLayoutProvider>
  );
}