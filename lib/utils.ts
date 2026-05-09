import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { LOCALE_OPTIONS, type SupportedLocale } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getLocaleDir(locale: SupportedLocale): "ltr" | "rtl" {
  return LOCALE_OPTIONS.find((l) => l.code === locale)?.dir ?? "ltr";
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getAssetTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    primary_logo: "Primary Logo",
    icon: "Icon",
    social_header: "Social Header",
    brand_pattern: "Brand Pattern",
    other: "Other",
  };
  return labels[type] ?? type;
}
