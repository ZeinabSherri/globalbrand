"use client";

import React, { useState } from "react";
import { Search, Wand2, Copy, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useMutation } from "@tanstack/react-query";
import { toast } from "@/hooks/useToast";
import type { SeoResponse, SupportedLocale } from "@/types";
import { LOCALE_OPTIONS } from "@/types";

interface SeoGeneratorProps {
  projectId: string;
  content: string;
  brandName: string;
  brandVoice: string | null;
  targetLocale?: SupportedLocale;
}

async function callSeoApi(payload: object): Promise<SeoResponse> {
  const res = await fetch("/api/ai/seo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? "SEO generation failed");
  }
  return res.json();
}

function MetaField({
  label,
  value,
  maxChars,
  hint,
}: {
  label: string;
  value: string;
  maxChars: number;
  hint?: string;
}) {
  function copy() {
    navigator.clipboard.writeText(value);
    toast({ title: "Copied!", description: `${label} copied.` });
  }

  const pct = Math.min((value.length / maxChars) * 100, 100);
  const color = pct > 90 ? "bg-destructive" : pct > 75 ? "bg-amber-500" : "bg-emerald-500";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </span>
        <div className="flex items-center gap-2">
          <span className={`text-xs ${pct > 90 ? "text-destructive" : "text-muted-foreground"}`}>
            {value.length}/{maxChars}
          </span>
          <button onClick={copy} className="text-muted-foreground hover:text-foreground transition-colors">
            <Copy className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      <div className="rounded-md border border-border bg-muted/40 px-3 py-2 text-sm leading-relaxed">
        {value || <span className="text-muted-foreground italic">—</span>}
      </div>
      {/* Character progress bar */}
      <div className="h-1 w-full rounded-full bg-muted">
        <div className={`h-1 rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function SeoGenerator({
  projectId,
  content,
  brandName,
  brandVoice,
  targetLocale: initLocale = "en",
}: SeoGeneratorProps) {
  const [keywords, setKeywords] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState("");
  const [targetLocale, setTargetLocale] = useState<SupportedLocale>(initLocale);
  const [result, setResult] = useState<SeoResponse | null>(null);

  const { mutate: generate, isPending } = useMutation({
    mutationFn: () =>
      callSeoApi({
        content,
        targetLocale,
        targetKeywords: keywords,
        brandName,
        brandVoice,
        projectId,
      }),
    onSuccess: (data) => {
      setResult(data);
      toast({ title: "SEO metadata generated!", description: "Review and copy your metadata below." });
    },
    onError: (err) => {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Something went wrong",
        variant: "destructive",
      });
    },
  });

  function addKeyword() {
    const kw = keywordInput.trim();
    if (kw && !keywords.includes(kw)) {
      setKeywords((prev) => [...prev, kw]);
    }
    setKeywordInput("");
  }

  function removeKeyword(kw: string) {
    setKeywords((prev) => prev.filter((k) => k !== kw));
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Search className="h-4 w-4 text-primary" />
            SEO & Metadata Generator
          </CardTitle>
          <CardDescription>
            Generate region-optimized meta tags, OG tags, and image alt texts.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Target locale */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium">Target region:</span>
            {LOCALE_OPTIONS.map((l) => (
              <button
                key={l.code}
                onClick={() => setTargetLocale(l.code)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  targetLocale === l.code
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/50"
                }`}
              >
                {l.flag} {l.label}
              </button>
            ))}
          </div>

          {/* Keywords */}
          <div className="space-y-2">
            <span className="text-sm font-medium">Target keywords</span>
            <div className="flex gap-2">
              <Input
                placeholder="Add a keyword…"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") { e.preventDefault(); addKeyword(); }
                }}
                className="flex-1"
              />
              <Button variant="outline" size="sm" onClick={addKeyword}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {keywords.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {keywords.map((kw) => (
                  <Badge key={kw} variant="secondary" className="gap-1 pe-1">
                    {kw}
                    <button onClick={() => removeKeyword(kw)}>
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <Button
            onClick={() => generate()}
            loading={isPending}
            disabled={!content.trim()}
            className="gap-2"
          >
            <Wand2 className="h-4 w-4" />
            {isPending ? "Generating…" : "Generate SEO Metadata"}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Generated Metadata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <MetaField label="Meta Title" value={result.metaTitle} maxChars={60} hint="Ideal: 50–60 characters" />
            <MetaField label="Meta Description" value={result.metaDescription} maxChars={160} hint="Ideal: 120–160 characters" />
            <MetaField label="OG Title" value={result.ogTitle} maxChars={70} />
            <MetaField label="OG Description" value={result.ogDescription} maxChars={200} />

            {result.altTextSuggestions?.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Image Alt Text Suggestions
                </span>
                <ol className="space-y-2">
                  {result.altTextSuggestions.map((alt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                        {i + 1}
                      </span>
                      <span className="text-sm">{alt}</span>
                      <button
                        onClick={() => { navigator.clipboard.writeText(alt); toast({ title: "Copied!" }); }}
                        className="ms-auto text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
