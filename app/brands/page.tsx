"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Layers, Globe, Mic } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Modal, ModalContent, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { toast } from "@/hooks/useToast";
import type { Brand, CreateBrandForm } from "@/types";

async function fetchBrands(): Promise<Brand[]> {
  const res = await fetch("/api/brands");
  if (!res.ok) throw new Error("Failed to load brands");
  return res.json();
}

async function createBrand(form: CreateBrandForm): Promise<Brand> {
  const res = await fetch("/api/brands", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(form),
  });
  if (!res.ok) throw new Error("Failed to create brand");
  return res.json();
}

const EMPTY_FORM: CreateBrandForm = {
  name: "",
  industry: "",
  brand_voice: "",
  primary_color: "#6366f1",
  secondary_color: "#a5b4fc",
  website: "",
};

export default function BrandsPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<CreateBrandForm>(EMPTY_FORM);

  const { data: brands = [], isLoading } = useQuery({
    queryKey: ["brands"],
    queryFn: fetchBrands,
  });

  const { mutate: create, isPending } = useMutation({
    mutationFn: createBrand,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      setOpen(false);
      setForm(EMPTY_FORM);
      toast({ title: "Brand created!" });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  function setField<K extends keyof CreateBrandForm>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  return (
    <DashboardLayout title="Brands">
      <div className="space-y-6">
        {/* Header action */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {brands.length} brand{brands.length !== 1 ? "s" : ""}
          </p>
          <Button onClick={() => setOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" /> New Brand
          </Button>
        </div>

        {/* Brand grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="h-40" />
              </Card>
            ))}
          </div>
        ) : brands.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border py-20 text-center">
            <Layers className="h-12 w-12 text-muted-foreground/40" />
            <p className="mt-3 font-medium">No brands yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Create your first brand to get started</p>
            <Button className="mt-4" onClick={() => setOpen(true)}>
              <Plus className="me-2 h-4 w-4" /> Create Brand
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand) => (
              <Link key={brand.id} href={`/brands/${brand.id}`}>
                <Card className="cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        {/* Color swatch */}
                        <div
                          className="h-10 w-10 shrink-0 rounded-lg border border-border"
                          style={{ backgroundColor: brand.primary_color ?? "#6366f1" }}
                        />
                        <div>
                          <CardTitle className="text-base">{brand.name}</CardTitle>
                          {brand.industry && (
                            <CardDescription className="text-xs">{brand.industry}</CardDescription>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-2">
                    {brand.brand_voice && (
                      <div className="flex items-start gap-2 rounded-md bg-muted/50 p-2">
                        <Mic className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        <p className="text-xs text-muted-foreground line-clamp-2">{brand.brand_voice}</p>
                      </div>
                    )}
                    <div className="mt-3 flex flex-wrap gap-1">
                      {brand.website && (
                        <Badge variant="outline" className="gap-1 text-xs">
                          <Globe className="h-3 w-3" />
                          {brand.website.replace(/https?:\/\/(www\.)?/, "")}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Create brand modal */}
      <Modal open={open} onOpenChange={setOpen}>
        <ModalContent className="max-w-md">
          <ModalHeader>
            <ModalTitle>Create Brand</ModalTitle>
            <ModalDescription>Add a new brand to your Identity Vault.</ModalDescription>
          </ModalHeader>
          <div className="space-y-4 py-2">
            <Input label="Brand name *" value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="Acme Corp" />
            <Input label="Industry" value={form.industry} onChange={(e) => setField("industry", e.target.value)} placeholder="E-commerce, SaaS, Fashion…" />
            <Textarea label="Brand Voice *" value={form.brand_voice} onChange={(e) => setField("brand_voice", e.target.value)} placeholder="Professional yet playful. Speaks directly to millennials…" hint="Describe your brand's personality and tone." rows={3} />
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Primary color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={form.primary_color} onChange={(e) => setField("primary_color", e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-input bg-background p-1" />
                  <span className="text-xs text-muted-foreground">{form.primary_color}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Secondary color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={form.secondary_color} onChange={(e) => setField("secondary_color", e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-input bg-background p-1" />
                  <span className="text-xs text-muted-foreground">{form.secondary_color}</span>
                </div>
              </div>
            </div>
            <Input label="Website" type="url" value={form.website} onChange={(e) => setField("website", e.target.value)} placeholder="https://acmecorp.com" />
          </div>
          <ModalFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => create(form)} loading={isPending} disabled={!form.name.trim()}>Create Brand</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </DashboardLayout>
  );
}
