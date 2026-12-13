import React, { useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { apiRequest, fileToBase64 } from '../lib/api.ts';

export function ImageUploadField({
  label,
  value,
  onChange,
  accept = 'image/jpeg,image/png,image/webp,image/svg+xml',
  placeholder = '/uploads/... or https://...',
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
  placeholder?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(null);
    setUploading(true);
    try {
      const payload = await fileToBase64(file);
      const res = await apiRequest<{ url: string }>('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      onChange(res.url);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-slate-700">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
        />
        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap shrink-0">
          {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
          Upload
          <input type="file" accept={accept} onChange={handleFile} className="hidden" />
        </label>
      </div>
      {err && <p className="text-xs text-red-600">{err}</p>}
    </div>
  );
}
