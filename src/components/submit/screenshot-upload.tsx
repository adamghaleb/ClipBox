"use client";

import { useRef, useState, useCallback } from "react";
import { Image as ImageIcon, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ──────────────────────────────────────────────────────────────────

interface ScreenshotUploadProps {
  file: File | null;
  preview: string | null;
  onFileSelect: (file: File) => void;
  onRemove: () => void;
}

// ─── Component ──────────────────────────────────────────────────────────────

export function ScreenshotUpload({
  file,
  preview,
  onFileSelect,
  onRemove,
}: ScreenshotUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) onFileSelect(dropped);
    },
    [onFileSelect],
  );

  const handleRemove = useCallback(() => {
    onRemove();
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [onRemove]);

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-text-secondary">
        Demographics Screenshot
      </label>
      <p className="mb-2 text-xs text-text-muted">
        Upload a screenshot of your video analytics showing audience
        demographics.
      </p>

      {preview ? (
        <div className="relative rounded-xl border border-border bg-bg-elevated p-2">
          <img
            src={preview}
            alt="Demographics screenshot"
            className="max-h-48 w-full rounded-lg object-contain"
          />
          <button
            onClick={handleRemove}
            className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-bg-base/80 text-text-muted transition-colors hover:bg-bg-base hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 transition-all duration-200",
            isDragging
              ? "border-brand bg-brand/5"
              : "border-border hover:border-border-strong hover:bg-bg-elevated",
          )}
        >
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-bg-elevated">
            <ImageIcon className="h-5 w-5 text-text-muted" />
          </div>
          <p className="text-sm font-medium text-text-secondary">
            {isDragging
              ? "Drop your screenshot here"
              : "Drag & drop or click to upload"}
          </p>
          <p className="mt-1 text-xs text-text-muted">PNG, JPG up to 10MB</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              if (selected) onFileSelect(selected);
            }}
          />
        </div>
      )}
    </div>
  );
}
