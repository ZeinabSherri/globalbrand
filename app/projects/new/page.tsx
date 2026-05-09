"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/hooks/useToast";
import { LOCALE_OPTIONS, type SupportedLocale } from "@/types";
import type { Brand } from "@/types";

function NewProjectForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedBrandId = searchParams.get("brandId") ?? "";

  const [name, setName] = useState("");
  const [brandId, setBrandId] = useState(preselectedBrandId);
  const [sourceContent, setSourceContent] = useState("");
  const [sourceLocale, setSourceLocale] = useState<SupportedLocale>("en");
  const [targetLocale, setTargetLocale] = useState<SupportedLocale>("ar");
  const [loading, setLoading] = useState(false);

  const { data: brands = [] } = useQuery<Brand[]>({
    queryKey: ["brands"],
    queryFn: async () => {
      const res = await fetch("/api/brands");
      if (!res.ok) throw new Error("Failed to load brands");
      return res.json();
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!brandId) { toast({ title: "Select a brand", variant: "destructive" }); return; }
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("projects")
      .insert({ name, brand_id: brandId, source_content: sourceContent, source_locale: sourceLocale, target_locale: targetLocale, status: "draft" })
      .select()
      .single();

    setLoading(false);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    router.push(`/projects/${data.id}`);
  }

  return (
    <DashboardLayout title="New Project">
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Create a localization project</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Project name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Winter Collection — Arabic"
                required
              />

              <div className="space-y-1.5">
                <label className="text-sm font-medium">Brand *</label>
                <select
                  value={brandId}
                  onChange={(e) => setBrandId(e.target.value)}
                  required
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">Select a brand…</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Source language</label>
                  <select
                    value={sourceLocale}
                    onChange={(e) => setSourceLocale(e.target.value as SupportedLocale)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {LOCALE_OPTIONS.map((l) => (
                      <option key={l.code} value={l.code}>{l.flag} {l.label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Target language</label>
                  <select
                    value={targetLocale}
                    onChange={(e) => setTargetLocale(e.target.value as SupportedLocale)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {LOCALE_OPTIONS.map((l) => (
                      <option key={l.code} value={l.code}>{l.flag} {l.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <Textarea
                label="Source content (optional)"
                value={sourceContent}
                onChange={(e) => setSourceContent(e.target.value)}
                placeholder="Paste your original copy here, or add it later in the editor…"
                hint="You can always add or edit content in the project editor."
                rows={6}
              />

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                <Button type="submit" loading={loading} disabled={!name.trim()}>Create Project</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

export default function NewProjectPage() {
  return (
    <Suspense>
      <NewProjectForm />
    </Suspense>
  );
}
