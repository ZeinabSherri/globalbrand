import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AssetUploader } from "@/components/brand/AssetUploader";
import { BrandVaultCard } from "@/components/brand/BrandVaultCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Mic, Palette, Plus } from "lucide-react";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function BrandDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: brand } = await supabase
    .from("brands")
    .select("*")
    .eq("id", id)
    .single();

  if (!brand) notFound();

  const { data: assets } = await supabase
    .from("assets")
    .select("*")
    .eq("brand_id", id)
    .order("created_at", { ascending: false });

  return (
    <DashboardLayout title={brand.name}>
      <div className="space-y-8">
        {/* Brand info */}
        <div className="flex flex-wrap items-start gap-6">
          <div
            className="h-16 w-16 rounded-xl border border-border shadow-sm"
            style={{ backgroundColor: brand.primary_color ?? "#6366f1" }}
          />
          <div className="flex-1">
            <h2 className="font-heading text-2xl font-bold">{brand.name}</h2>
            {brand.industry && <p className="text-muted-foreground">{brand.industry}</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              {brand.primary_color && (
                <Badge variant="outline" className="gap-1.5">
                  <Palette className="h-3 w-3" />
                  {brand.primary_color}
                </Badge>
              )}
              {brand.secondary_color && (
                <Badge variant="outline" className="gap-1.5">
                  <Palette className="h-3 w-3 opacity-60" />
                  {brand.secondary_color}
                </Badge>
              )}
            </div>
          </div>
          <Button asChild>
            <Link href={`/projects/new?brandId=${brand.id}`}>
              <Plus className="me-2 h-4 w-4" /> New Project
            </Link>
          </Button>
        </div>

        {/* Brand Voice */}
        {brand.brand_voice && (
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Mic className="h-4 w-4 text-primary" />
                Brand Voice
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-foreground/80">{brand.brand_voice}</p>
            </CardContent>
          </Card>
        )}

        {/* Identity Vault */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-lg font-semibold">Identity Vault</h3>
            <Badge variant="secondary">{assets?.length ?? 0} asset{assets?.length !== 1 ? "s" : ""}</Badge>
          </div>

          {/* Uploader */}
          <Card>
            <CardContent className="pt-6">
              <AssetUploader brandId={brand.id} />
            </CardContent>
          </Card>

          {/* Asset grid */}
          {assets && assets.length > 0 && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {assets.map((asset) => (
                <BrandVaultCard key={asset.id} asset={asset} />
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
