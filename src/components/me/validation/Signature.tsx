"use client";

import { useState } from 'react';
import ValidationTable from './ValidationTables';
import { ValidationItem } from '@/types/ValidationTypes';

export default function SignaturesPage() {
  const [signatures, setSignatures] = useState<ValidationItem[]>([]);

  const handleAddSignature = ({
    title,
    file,
    previewUrl,
  }: {
    title: string;
    file: File;
    previewUrl: string;
  }) => {
    const newItem: ValidationItem = {
      id: crypto.randomUUID(),
      title,
      fileName: file.name,
      fileUrl: previewUrl,
      createdAt: new Date().toISOString(),
    };
    setSignatures((prev) => [newItem, ...prev]);
  };

  const handleDelete = (id: string) => {
    setSignatures((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <ValidationTable
      type="signature"
      items={signatures}
      onAdd={handleAddSignature}
      onDelete={handleDelete}
    />
  );
}