export type ValidationType = 'signature' | 'stamp';

export interface ValidationItem {
  id: string;
  title: string;
  fileUrl: string;
  fileName: string;
  createdAt: string;
}