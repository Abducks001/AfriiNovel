"use client";
import React, { useRef, useState } from "react";

type Props = {
  uploadUrl: string;
  deleteUrl?: string;
  allowedTypes: string[];
  maxBytes: number;
  fieldName?: string;
  currentUrl?: string | null;
  onUploaded?: (res: any) => void;
  onDeleted?: () => void;
};

export default function FileUpload({ uploadUrl, deleteUrl, allowedTypes, maxBytes, fieldName = 'file', currentUrl = null, onUploaded, onDeleted }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startUpload = (file: File) => {
    if (!allowedTypes.includes(file.type)) return setError('Invalid file type');
    if (file.size > maxBytes) return setError('File too large');
    setError(null);
    setLoading(true);

    const xhr = new XMLHttpRequest();
    const form = new FormData();
    form.append(fieldName, file);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
    };

    xhr.onload = () => {
      setLoading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        try { const json = JSON.parse(xhr.responseText); onUploaded?.(json); } catch { onUploaded?.(xhr.responseText); }
      } else {
        setError(`Upload failed (${xhr.status})`);
      }
    };

    xhr.onerror = () => {
      setLoading(false);
      setError('Network error');
    };

    xhr.open('POST', uploadUrl);
    xhr.send(form);
  };

  const onPick = () => inputRef.current?.click();

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) startUpload(f);
  };

  const doDelete = async () => {
    if (!deleteUrl) return;
    setLoading(true);
    try {
      const res = await fetch(deleteUrl, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: currentUrl }) });
      const json = await res.json();
      if (res.ok) {
        onDeleted?.();
      } else {
        setError(json?.error || 'Delete failed');
      }
    } catch (e) {
      setError('Network error');
    } finally { setLoading(false); }
  };

  return (
    <div className="w-full">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <input ref={inputRef} type="file" accept={allowedTypes.join(',')} className="hidden" onChange={onChange} />
          <button type="button" onClick={onPick} className="w-full rounded border px-3 py-2 text-sm">{currentUrl ? 'Replace' : 'Choose file'}</button>
        </div>
        {currentUrl && (
          <button type="button" onClick={doDelete} className="rounded border px-3 py-2 text-sm text-red-600">Delete</button>
        )}
      </div>

      <div className="mt-3">
        {loading && <div className="text-sm text-slate-500">Uploading... {progress}%</div>}
        {error && <div className="text-sm text-red-600">{error}</div>}
        {currentUrl && !loading && (
          <img src={currentUrl} alt="preview" className="mt-2 max-h-40 w-auto rounded object-cover" />
        )}
      </div>
    </div>
  );
}
