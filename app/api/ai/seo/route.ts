import { NextRequest, NextResponse } from "next/server";
import { generateSeoMetadata } from "@/lib/ai/anthropic";
import { createClient } from "@/lib/supabase/server";
import type { SeoRequest } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as SeoRequest & { projectId?: string };
    const { content, targetLocale, targetKeywords, brandName, brandVoice, projectId } = body;

    if (!content?.trim() || !targetLocale) {
      return NextResponse.json({ error: "content and targetLocale are required" }, { status: 400 });
    }

    const result = await generateSeoMetadata({
      content,
      targetLocale,
      targetKeywords: targetKeywords ?? [],
      brandName: brandName ?? "Brand",
      brandVoice: brandVoice ?? null,
    });

    // Persist SEO metadata to the database if projectId provided
    if (projectId) {
      await supabase.from("seo_metadata").upsert({
        project_id: projectId,
        meta_title: result.metaTitle,
        meta_description: result.metaDescription,
        og_title: result.ogTitle,
        og_description: result.ogDescription,
        target_keywords: targetKeywords ?? [],
      }, { onConflict: "project_id" });
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("[/api/ai/seo]", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
