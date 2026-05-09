"use client";

import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, ImageIcon, CheckCircle2, AlertCircle } from "lucide-react";
import { cn, formatFileSize, getAssetTypeLabel } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import type { AssetType } from "@/types";

const ASSET_TYPES: { value: AssetType; label: string }[] = [
  { value: "primary_logo", label: "Primary Logo" },
  { value: "icon", label: "Icon" },
  { value: "social_header", label: "Social Header" },
  { value: "brand_pattern", label: "Brand Pattern" },
  { value: "other", label: "Other" },
];

const ACCEPTED_MIME = {
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/svg+xml": [".svg"],
  "image/webp": [".webp"],
};

interface PendingFile {
  file: File;
  assetType: AssetType;
  preview: string;
  status: "pending" | "uploading" | "done" | "error";
  error?: string;
}

interface AssetUploaderProps {
  brandId: string;
  onUploadComplete?: () => void;
}

export function AssetUploader({ brandId, onUploadComplete }: AssetUploaderProps) {
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const queryClient = useQueryClient();

  const onDrop = useCallback((accepted: File[]) => {
    const newFiles: PendingFile[] = accepted.map((file) => ({
      file,
      assetType: "primary_logo",
      preview: URL.createObjectURL(file),
      status: "pending",
    }));
    setPendingFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_MIME,
    maxSize: 10 * 1024 * 1024, // 10 MB
    multiple: true,
  });

  function updateFileType(index: number, assetType: AssetType) {
    setPendingFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, assetType } : f))
    );
  }

  function removeFile(index: number) {
    setPendingFiles((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function uploadAll() {
    if (!pendingFiles.length) return;
    setIsUploading(true);
    const supabase = createClient();

    for (let i = 0; i < pendingFiles.length; i++) {
      const pf = pendingFiles[i];
      if (pf.status === "done") continue;

      setPendingFiles((prev) =>
        prev.map((f, idx) => (idx === i ? { ...f, status: "uploading" } : f))
      );

      try {
        const ext = pf.file.name.split(".").pop();
        const storagePath = `${brandId}/${Date.now()}-${pf.assetType}.${ext}`;

        const { error: storageError } = await supabase.storage
          .from("brand-assets")
          .upload(storagePath, pf.file, { cacheControl: "3600", upsert: false });

        if (storageError) throw storageError;

        const { data: urlData } = supabase.storage
          .from("brand-assets")
          .getPublicUrl(storagePath);

        const { error: dbError } = await supabase.from("assets").insert({
          brand_id: brandId,
          name: pf.file.name,
          asset_type: pf.assetType,
          storage_path: storagePath,
          public_url: urlData.publicUrl,
          mime_type: pf.file.type,
          file_size: pf.file.size,
        });

        if (dbError) throw dbError;

        setPendingFiles((prev) =>
          prev.map((f, idx) => (idx === i ? { ...f, status: "done" } : f))
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "Upload failed";
        setPendingFiles((prev) =>
          prev.map((f, idx) =>
            idx === i ? { ...f, status: "error", error: message } : f
          )
        );
      }
    }

    setIsUploading(false);
    await queryClient.invalidateQueries({ queryKey: ["assets", brandId] });
    onUploadComplete?.();
  }

  const hasPending = pendingFiles.some((f) => f.status === "pending" || f.status === "error");

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 text-center transition-colors cursor-pointer",
          isDragActive
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-accent/50"
        )}
      >
        <input {...getInputProps()} />
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Upload className="h-6 w-6 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium text-foreground">
            {isDragActive ? "Drop files here" : "Drag & drop brand assets"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            PNG, JPG, SVG, WebP — max 10 MB each
          </p>
        </div>
        <Button variant="outline" size="sm" type="button">
          Browse files
        </Button>
      </div>

      {/* Pending file list */}
      {pendingFiles.length > 0 && (
        <div className="space-y-2">
          {pendingFiles.map((pf, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-lg border border-border bg-card p-3"
            >
              {/* Thumbnail */}
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                {pf.preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={pf.preview}
                    alt={pf.file.name}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <ImageIcon className="m-auto h-6 w-6 text-muted-foreground" />
                )}
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{pf.file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(pf.file.size)}
                </p>
                {pf.error && (
                  <p className="text-xs text-destructive">{pf.error}</p>
                )}
              </div>

              {/* Asset type selector */}
              {pf.status === "pending" || pf.status === "error" ? (
                <select
                  value={pf.assetType}
                  onChange={(e) => updateFileType(i, e.target.value as AssetType)}
                  className="h-8 rounded-md border border-input bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  {ASSET_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="text-xs text-muted-foreground">
                  {getAssetTypeLabel(pf.assetType)}
                </span>
              )}

              {/* Status icon */}
              {pf.status === "uploading" && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              )}
              {pf.status === "done" && (
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              )}
              {pf.status === "error" && (
                <AlertCircle className="h-5 w-5 text-destructive" />
              )}

              {/* Remove */}
              {(pf.status === "pending" || pf.status === "error") && (
                <button
                  onClick={() => removeFile(i)}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {hasPending && (
        <Button onClick={uploadAll} loading={isUploading} className="w-full">
          {isUploading ? "Uploading…" : `Upload ${pendingFiles.filter((f) => f.status === "pending" || f.status === "error").length} file(s)`}
        </Button>
      )}
    </div>
  );
}
