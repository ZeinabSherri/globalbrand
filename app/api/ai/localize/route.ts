import { NextRequest, NextResponse } from "next/server";
import { localizeContent } from "@/lib/ai/anthropic";
import { createClient } from "@/lib/supabase/server";
import type { LocalizeRequest } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as LocalizeRequest & { projectId?: string };
    const { sourceContent, sourceLocale, targetLocale, brandVoice, brandName, industry, projectId } = body;

    if (!sourceContent?.trim() || !targetLocale) {
      return NextResponse.json({ error: "sourceContent and targetLocale are required" }, { status: 400 });
    }

    const result = await localizeContent({
      sourceContent,
      sourceLocale: sourceLocale ?? "en",
      targetLocale,
      brandVoice: brandVoice ?? "Professional",
      brandName: brandName ?? "Brand",
      industry: industry ?? null,
    });

    // Persist localized content to the project row if projectId provided
    if (projectId) {
      await supabase
        .from("projects")
        .update({
          localized_content: result.localizedContent,
          status: "completed",
          target_locale: targetLocale,
        })
        .eq("id", projectId);
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("[/api/ai/localize]", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
