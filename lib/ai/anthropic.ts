import Anthropic from "@anthropic-ai/sdk";
import { buildLocalizationPrompt, buildSeoPrompt } from "./prompts";
import type {
  LocalizeRequest,
  LocalizeResponse,
  SeoRequest,
  SeoResponse,
} from "@/types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = "claude-sonnet-4-6";

async function callClaude(prompt: string): Promise<string> {
  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const block = message.content[0];
  if (block.type !== "text") throw new Error("Unexpected response type from Claude");
  return block.text;
}

function parseJson<T>(raw: string): T {
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("No JSON object found in AI response");
  return JSON.parse(match[0]) as T;
}

export async function localizeContent(
  req: LocalizeRequest
): Promise<LocalizeResponse> {
  const prompt = buildLocalizationPrompt(req);
  const raw = await callClaude(prompt);
  return parseJson<LocalizeResponse>(raw);
}

export async function generateSeoMetadata(
  req: SeoRequest
): Promise<SeoResponse> {
  const prompt = buildSeoPrompt(req);
  const raw = await callClaude(prompt);
  return parseJson<SeoResponse>(raw);
}
