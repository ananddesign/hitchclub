import { NextResponse } from "next/server";
import { buildPrompt, type GenerationRequest, type GenerationResponse } from "@/lib/generation/prompt";
import { getProvider, ProviderError, providerInfo } from "@/lib/server/providers";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function GET() {
  return NextResponse.json(providerInfo());
}

export async function POST(request: Request) {
  let req: GenerationRequest;
  try {
    req = (await request.json()) as GenerationRequest;
  } catch {
    return NextResponse.json<GenerationResponse>({ status: "error", message: "Malformed request", provider: "none", retryable: false }, { status: 400 });
  }
  if (!req?.direction || !req?.treatment || !req?.palette) {
    return NextResponse.json<GenerationResponse>({ status: "error", message: "Missing direction, treatment or palette", provider: "none", retryable: false }, { status: 400 });
  }

  const { prompt } = buildPrompt(req);
  const provider = getProvider();

  if (!provider) {
    // Honest mock: no image is returned and the client draws procedural artwork, labelled as such.
    return NextResponse.json<GenerationResponse>({
      status: "mock",
      mode: "mock",
      provider: "mock",
      reason: "No image provider configured (set OPENAI_API_KEY or GEMINI_API_KEY).",
      prompt,
    });
  }

  try {
    const { image, model } = await provider.generate(req, prompt);
    return NextResponse.json<GenerationResponse>({ status: "ok", mode: "ai", image, provider: provider.info.provider, model, prompt });
  } catch (e) {
    const err = e instanceof ProviderError ? e : new ProviderError(e instanceof Error ? e.message : "Generation failed");
    return NextResponse.json<GenerationResponse>(
      { status: "error", message: err.message, provider: provider.info.provider, retryable: err.retryable },
      { status: 502 },
    );
  }
}
