// ─────────────────────────────────────────────
// Core domain types mirroring the DB schema
// ─────────────────────────────────────────────

export type SubscriptionStatus = "free" | "pro" | "enterprise";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  subscription_status: SubscriptionStatus;
  subscription_expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Brand {
  id: string;
  profile_id: string;
  name: string;
  industry: string | null;
  brand_voice: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  website: string | null;
  created_at: string;
  updated_at: string;
}

export type AssetType =
  | "primary_logo"
  | "icon"
  | "social_header"
  | "brand_pattern"
  | "other";

export interface Asset {
  id: string;
  brand_id: string;
  name: string;
  asset_type: AssetType;
  storage_path: string;
  public_url: string;
  mime_type: string | null;
  file_size: number | null;
  created_at: string;
}

export type ProjectStatus = "draft" | "in_progress" | "completed";

export interface Project {
  id: string;
  brand_id: string;
  name: string;
  source_content: string | null;
  source_locale: string;
  target_locale: string;
  localized_content: string | null;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export interface SeoMetadata {
  id: string;
  project_id: string;
  meta_title: string | null;
  meta_description: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image_url: string | null;
  alt_texts: Record<string, string> | null;
  target_keywords: string[];
  generated_at: string;
}

// ─────────────────────────────────────────────
// API payload types
// ─────────────────────────────────────────────

export interface LocalizeRequest {
  sourceContent: string;
  sourceLocale: string;
  targetLocale: string;
  brandVoice: string;
  brandName: string;
  industry: string | null;
}

export interface LocalizeResponse {
  localizedContent: string;
  notes: string;
}

export interface SeoRequest {
  content: string;
  targetLocale: string;
  targetKeywords: string[];
  brandName: string;
  brandVoice: string | null;
}

export interface SeoResponse {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  altTextSuggestions: string[];
}

// ─────────────────────────────────────────────
// Form types
// ─────────────────────────────────────────────

export interface CreateBrandForm {
  name: string;
  industry: string;
  brand_voice: string;
  primary_color: string;
  secondary_color: string;
  website: string;
}

export interface CreateProjectForm {
  name: string;
  source_content: string;
  source_locale: string;
  target_locale: string;
}

// ─────────────────────────────────────────────
// Locale / i18n
// ─────────────────────────────────────────────

export type SupportedLocale = "en" | "ar" | "fr";

export interface LocaleOption {
  code: SupportedLocale;
  label: string;
  dir: "ltr" | "rtl";
  flag: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { code: "en", label: "English", dir: "ltr", flag: "🇺🇸" },
  { code: "ar", label: "العربية", dir: "rtl", flag: "🇸🇦" },
  { code: "fr", label: "Français", dir: "ltr", flag: "🇫🇷" },
];

// ─────────────────────────────────────────────
// UI helpers
// ─────────────────────────────────────────────

export interface NavItem {
  label: string;
  href: string;
  icon: string;
}
