import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LocalizationEditor } from "@/components/editor/LocalizationEditor";
import { SeoGenerator } from "@/components/editor/SeoGenerator";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { Badge } from "@/components/ui/Badge";
import type { SupportedLocale } from "@/types";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*, brands(name, brand_voice, industry, primary_color)")
    .eq("id", id)
    .single();

  if (!project) notFound();

  const brand = project.brands as {
    name: string;
    brand_voice: string | null;
    industry: string | null;
    primary_color: string | null;
  };

  return (
    <DashboardLayout title={project.name}>
      <div className="space-y-6">
        {/* Project meta */}
        <div className="flex flex-wrap items-center gap-3">
          <div
            className="h-8 w-8 rounded-md"
            style={{ backgroundColor: brand.primary_color ?? "#6366f1" }}
          />
          <span className="text-sm text-muted-foreground">{brand.name}</span>
          <Badge variant="outline">
            {project.source_locale} → {project.target_locale}
          </Badge>
          <Badge
            variant={
              project.status === "completed"
                ? "success"
                : project.status === "in_progress"
                ? "warning"
                : "secondary"
            }
          >
            {project.status.replace("_", " ")}
          </Badge>
        </div>

        {/* Tabs: Localization | SEO */}
        <TabsPrimitive.Root defaultValue="localization" className="space-y-4">
          <TabsPrimitive.List className="inline-flex h-10 items-center gap-1 rounded-lg border border-border bg-muted p-1">
            {["localization", "seo"].map((tab) => (
              <TabsPrimitive.Trigger
                key={tab}
                value={tab}
                className="inline-flex items-center justify-center rounded-md px-4 py-1.5 text-sm font-medium transition-colors data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm text-muted-foreground capitalize"
              >
                {tab === "localization" ? "Localization Engine" : "SEO Generator"}
              </TabsPrimitive.Trigger>
            ))}
          </TabsPrimitive.List>

          <TabsPrimitive.Content value="localization">
            <LocalizationEditor
              projectId={project.id}
              brandId={project.brand_id}
              brandVoice={brand.brand_voice ?? "Professional"}
              brandName={brand.name}
              industry={brand.industry}
              initialSource={project.source_content ?? ""}
              initialLocalized={project.localized_content ?? ""}
              sourceLocale={project.source_locale as SupportedLocale}
              targetLocale={project.target_locale as SupportedLocale}
            />
          </TabsPrimitive.Content>

          <TabsPrimitive.Content value="seo">
            <SeoGenerator
              projectId={project.id}
              content={project.localized_content ?? project.source_content ?? ""}
              brandName={brand.name}
              brandVoice={brand.brand_voice}
              targetLocale={project.target_locale as SupportedLocale}
            />
          </TabsPrimitive.Content>
        </TabsPrimitive.Root>
      </div>
    </DashboardLayout>
  );
}
