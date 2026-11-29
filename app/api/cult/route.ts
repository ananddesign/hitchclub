import { NextResponse } from "next/server";
import { cultTemplate, cutoutPrompt, decorPrompt, scenePrompt, type CultTemplateId } from "@/lib/cult";
import { openaiCutout, ProviderError } from "@/lib/server/providers";

export const runtime = "nodejs";
export const maxDuration = 180;

export async function GET() {
  return NextResponse.json({ ai: Boolean(process.env.OPENAI_API_KEY), model: process.env.OPENAI_CUTOUT_MODEL || "gpt-image-1.5" });
}

/**
 * mode "subject": an AI-drawn fictional couple (only used when there is no photo).
 * mode "decor": decoration only, no people — the couple's real photo is composited in the browser,
 * so their faces are never sent to or redrawn by the model.
 * mode "scene": a whole fictional photograph for the photo-card template (no photo given).
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { template?: CultTemplateId; mode?: "subject" | "decor" | "scene" } | null;
  if (!body?.template) return NextResponse.json({ status: "error", message: "Missing template" }, { status: 400 });
  if (!process.env.OPENAI_API_KEY)
    return NextResponse.json({ status: "mock", message: "No OpenAI key configured — showing a preview without AI artwork." });
  const tpl = cultTemplate(body.template);
  const mode = body.mode ?? "subject";
  if (mode === "decor" && !tpl.decor) return NextResponse.json({ status: "error", message: "This template needs no AI decoration." }, { status: 400 });
  // Classic templates are taller than square, so they get a portrait canvas.
  const size = tpl.size.h > tpl.size.w * 1.05 ? "1024x1536" : "1024x1024";
  try {
    const { image, model } =
      mode === "scene"
        ? await openaiCutout(scenePrompt(body.template), [], { background: "opaque", size: "1024x1536" })
        : await openaiCutout(mode === "decor" ? decorPrompt(body.template) : cutoutPrompt(body.template, false), [], { size: tpl.section === "classic" ? size : "1024x1024" });
    return NextResponse.json({ status: "ok", image, model });
  } catch (e) {
    const err = e instanceof ProviderError ? e : new ProviderError(e instanceof Error ? e.message : "Generation failed");
    return NextResponse.json({ status: "error", message: err.message, retryable: err.retryable }, { status: 502 });
  }
}
