import type { LocalizeRequest, SeoRequest } from "@/types";

export function buildLocalizationPrompt(req: LocalizeRequest): string {
  return `You are a world-class transcreation specialist and brand strategist.

## Task
Transcreate the following content from ${req.sourceLocale} into ${req.targetLocale}.

## Brand Context
- Brand Name: ${req.brandName}
- Industry: ${req.industry ?? "General"}
- Brand Voice: "${req.brandVoice}"

## Rules
1. DO NOT merely translate word-for-word. Perform *transcreation*: adapt idioms, cultural references, humor, and emotional tone so the content feels native to the ${req.targetLocale} audience.
2. Preserve the Brand Voice ("${req.brandVoice}") in the target language.
3. Keep proper nouns and brand names unchanged.
4. If the target language is Arabic (ar), use Modern Standard Arabic unless the brand voice implies a specific dialect.
5. Respect reading direction: Arabic/Hebrew are RTL — punctuation and flow should be culturally appropriate.
6. Return ONLY a JSON object with two fields:
   - "localizedContent": the transcreated text
   - "notes": brief explanation of key transcreation decisions made (max 100 words)

## Source Content (${req.sourceLocale})
${req.sourceContent}`;
}

export function buildSeoPrompt(req: SeoRequest): string {
  return `You are an expert international SEO strategist.

## Task
Generate SEO metadata optimized for the ${req.targetLocale} market.

## Brand Context
- Brand Name: ${req.brandName}
- Brand Voice: "${req.brandVoice ?? "Professional"}"
- Target Keywords: ${req.targetKeywords.join(", ")}

## Content to Optimize
${req.content}

## Rules
1. Meta Title: max 60 characters, include primary keyword near the start.
2. Meta Description: 120–160 characters, include a call-to-action.
3. OG Title: can be slightly longer (max 70 chars), more engaging/emotional.
4. OG Description: 100–200 characters, social-share optimized.
5. Alt Text Suggestions: provide 3 alt text suggestions for brand images — descriptive, keyword-rich, under 125 characters each.
6. Adapt keyword usage to regional search behavior for ${req.targetLocale}.
7. Return ONLY a JSON object:
{
  "metaTitle": "",
  "metaDescription": "",
  "ogTitle": "",
  "ogDescription": "",
  "altTextSuggestions": ["", "", ""]
}`;
}
