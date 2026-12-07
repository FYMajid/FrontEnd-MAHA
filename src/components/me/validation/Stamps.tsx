"use client";

import { useState } from 'react';
import ValidationTable from './ValidationTables';
import { ValidationItem } from '@/types/ValidationTypes';

export default function StampsPage() {
  const [stamps, setStamps] = useState<ValidationItem[]>([]);

  const handleAddStamp = ({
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
    setStamps((prev) => [newItem, ...prev]);
  };

  const handleDelete = (id: string) => {
    setStamps((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <ValidationTable
      type="stamp"
      items={stamps}
      onAdd={handleAddStamp}
      onDelete={handleDelete}
    />
  );
}