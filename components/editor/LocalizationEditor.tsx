"use client";

import React, { useState } from "react";
import { Wand2, Copy, RefreshCw, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn, getLocaleDir } from "@/lib/utils";
import { LOCALE_OPTIONS, type SupportedLocale } from "@/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/useToast";

interface LocalizationEditorProps {
  projectId: string;
  brandId: string;
  brandVoice: string;
  brandName: string;
  industry: string | null;
  initialSource?: string;
  initialLocalized?: string;
  sourceLocale?: SupportedLocale;
  targetLocale?: SupportedLocale;
}

interface LocalizePayload {
  sourceContent: string;
  sourceLocale: string;
  targetLocale: string;
  brandVoice: string;
  brandName: string;
  industry: string | null;
  projectId: string;
}

async function callLocalizeApi(payload: LocalizePayload) {
  const res = await fetch("/api/ai/localize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? "Localization failed");
  }
  return res.json() as Promise<{ localizedContent: string; notes: string }>;
}

export function LocalizationEditor({
  projectId,
  brandVoice,
  brandName,
  industry,
  initialSource = "",
  initialLocalized = "",
  sourceLocale: initSrc = "en",
  targetLocale: initTarget = "ar",
}: LocalizationEditorProps) {
  const [sourceContent, setSourceContent] = useState(initialSource);
  const [localizedContent, setLocalizedContent] = useState(initialLocalized);
  const [notes, setNotes] = useState("");
  const [sourceLocale, setSourceLocale] = useState<SupportedLocale>(initSrc);
  const [targetLocale, setTargetLocale] = useState<SupportedLocale>(initTarget);
  const [showNotes, setShowNotes] = useState(false);
  const queryClient = useQueryClient();

  const srcOption = LOCALE_OPTIONS.find((l) => l.code === sourceLocale)!;
  const tgtOption = LOCALE_OPTIONS.find((l) => l.code === targetLocale)!;

  const { mutate: localize, isPending } = useMutation({
    mutationFn: () =>
      callLocalizeApi({
        sourceContent,
        sourceLocale,
        targetLocale,
        brandVoice,
        brandName,
        industry,
        projectId,
      }),
    onSuccess: (data) => {
      setLocalizedContent(data.localizedContent);
      setNotes(data.notes);
      queryClient.invalidateQueries({ queryKey: ["project", projectId] });
      toast({ title: "Transcreation complete", description: "AI has localized your content." });
    },
    onError: (err) => {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  function copyToClipboard() {
    navigator.clipboard.writeText(localizedContent);
    toast({ title: "Copied!", description: "Localized content copied to clipboard." });
  }

  return (
    <div className="space-y-4">
      {/* Locale selectors */}
      <div className="flex flex-wrap items-center gap-3">
        <LocaleSelector
          value={sourceLocale}
          onChange={(v) => setSourceLocale(v as SupportedLocale)}
          label="Source"
        />
        <span className="text-muted-foreground">→</span>
        <LocaleSelector
          value={targetLocale}
          onChange={(v) => setTargetLocale(v as SupportedLocale)}
          label="Target"
        />
        <Badge variant="outline" className="ms-auto">
          Brand Voice: {brandVoice || "Not set"}
        </Badge>
      </div>

      {/* Side-by-side editor */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Source */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <span>{srcOption.flag}</span>
              <span>{srcOption.label}</span>
              <Badge variant="secondary" className="ms-auto text-xs">
                Source
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={sourceContent}
              onChange={(e) => setSourceContent(e.target.value)}
              placeholder="Enter your source content here…"
              className={cn("min-h-[280px] resize-y font-body text-sm leading-relaxed")}
              dir={srcOption.dir}
            />
          </CardContent>
        </Card>

        {/* Target */}
        <Card className={isPending ? "animate-pulse" : ""}>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <span>{tgtOption.flag}</span>
              <span>{tgtOption.label}</span>
              <Badge variant="secondary" className="ms-auto text-xs">
                Transcreation
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={localizedContent}
              onChange={(e) => setLocalizedContent(e.target.value)}
              placeholder="AI-transcreated content will appear here…"
              className={cn(
                "min-h-[280px] resize-y font-body text-sm leading-relaxed",
                !localizedContent && "text-muted-foreground"
              )}
              dir={tgtOption.dir}
            />
          </CardContent>
        </Card>
      </div>

      {/* Action bar */}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          onClick={() => localize()}
          loading={isPending}
          disabled={!sourceContent.trim()}
          className="gap-2"
        >
          <Wand2 className="h-4 w-4" />
          {isPending ? "Transcreating…" : "Transcreate with AI"}
        </Button>

        {localizedContent && (
          <>
            <Button variant="outline" onClick={copyToClipboard} className="gap-2">
              <Copy className="h-4 w-4" />
              Copy
            </Button>
            <Button
              variant="outline"
              onClick={() => localize()}
              disabled={isPending}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Regenerate
            </Button>
          </>
        )}
      </div>

      {/* Translator notes */}
      {notes && (
        <Card className="bg-muted/40">
          <button
            onClick={() => setShowNotes((s) => !s)}
            className="flex w-full items-center gap-2 px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <Wand2 className="h-4 w-4" />
            Transcreation Notes
            <ChevronDown
              className={cn(
                "ms-auto h-4 w-4 transition-transform",
                showNotes && "rotate-180"
              )}
            />
          </button>
          {showNotes && (
            <div className="border-t border-border px-4 pb-4 pt-3 text-sm text-muted-foreground leading-relaxed">
              {notes}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function LocaleSelector({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  const selected = LOCALE_OPTIONS.find((l) => l.code === value);
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">{label}:</span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 appearance-none rounded-md border border-input bg-background pe-8 ps-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {LOCALE_OPTIONS.map((l) => (
            <option key={l.code} value={l.code}>
              {l.flag} {l.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute end-2 top-2.5 h-4 w-4 text-muted-foreground" />
      </div>
      {selected && (
        <Badge variant="outline" className="text-xs">
          {selected.dir.toUpperCase()}
        </Badge>
      )}
    </div>
  );
}
