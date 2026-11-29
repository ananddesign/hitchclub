import "server-only";
import { orderReferences, type GenerationRequest, type ProviderInfo } from "../generation/prompt";

/**
 * Image provider adapters. Keys live only in server env (see .env.example).
 * With no key configured the app runs in an explicitly labelled mock mode.
 */
export interface ImageProvider {
  info: ProviderInfo;
  generate(req: GenerationRequest, prompt: string): Promise<{ image: string; model: string }>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public retryable = true,
  ) {
    super(message);
  }
}

function dataUrlParts(u: string) {
  const m = /^data:([^;]+);base64,(.+)$/.exec(u);
  if (!m) throw new ProviderError("Reference image is not a base64 data URL", false);
  return { mime: m[1], data: m[2] };
}

const openai = (key: string): ImageProvider => {
  const model = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2";
  return {
    info: { provider: "openai", model, supportsReferences: true },
    async generate(req, prompt) {
      const size = req.format === "square" ? "1024x1024" : "1024x1536";
      let res: Response;
      if (req.references.length) {
        // Edits endpoint accepts the actual reference images as inputs.
        const form = new FormData();
        form.set("model", model);
        form.set("prompt", prompt);
        form.set("size", size);
        // Same order the prompt describes: identity references first, then style references.
        orderReferences(req.references).forEach((r, i) => {
          const { mime, data } = dataUrlParts(r.dataUrl);
          form.append("image[]", new Blob([Buffer.from(data, "base64")], { type: mime }), `reference-${i}.${mime.split("/")[1] ?? "jpg"}`);
        });
        res = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form });
      } else {
        res = await fetch("https://api.openai.com/v1/images/generations", {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model, prompt, size, n: 1 }),
        });
      }
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new ProviderError(json?.error?.message || `OpenAI returned ${res.status}`, res.status >= 500 || res.status === 429);
      const b64 = json?.data?.[0]?.b64_json;
      if (!b64) throw new ProviderError("OpenAI returned no image");
      return { image: `data:image/png;base64,${b64}`, model };
    },
  };
};

/**
 * Transparent-background cut-out (subject + flowers only) for the fixed cult
 * templates. gpt-image-2 does not support transparency, so this uses its own model.
 * Photos of the couple, when given, go to the edits endpoint as identity input.
 */
export async function openaiCutout(
  prompt: string,
  photos: string[],
  opts: { background?: "transparent" | "opaque"; size?: "1024x1024" | "1024x1536" } = {},
): Promise<{ image: string; model: string }> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new ProviderError("No OpenAI key configured", false);
  const model = process.env.OPENAI_CUTOUT_MODEL || "gpt-image-1.5";
  const common = { model, prompt, size: opts.size ?? "1024x1024", background: opts.background ?? "transparent", output_format: "png", quality: "high" };
  let res: Response;
  if (photos.length) {
    const form = new FormData();
    for (const [k, v] of Object.entries(common)) form.set(k, v);
    photos.slice(0, 4).forEach((u, i) => {
      const { mime, data } = dataUrlParts(u);
      form.append("image[]", new Blob([Buffer.from(data, "base64")], { type: mime }), `couple-${i}.${mime.split("/")[1] ?? "jpg"}`);
    });
    res = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body: form });
  } else {
    res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(common),
    });
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new ProviderError(json?.error?.message || `OpenAI returned ${res.status}`, res.status >= 500 || res.status === 429);
  const b64 = json?.data?.[0]?.b64_json;
  if (!b64) throw new ProviderError("OpenAI returned no image");
  return { image: `data:image/png;base64,${b64}`, model };
}

const gemini = (key: string): ImageProvider => {
  const model = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";
  return {
    info: { provider: "gemini", model, supportsReferences: true },
    async generate(req, prompt) {
      const aspectRatio = req.format === "square" ? "1:1" : req.format === "story" ? "9:16" : req.format === "portrait45" ? "4:5" : "3:4";
      const parts: unknown[] = [{ text: prompt }];
      for (const r of orderReferences(req.references)) {
        const { mime, data } = dataUrlParts(r.dataUrl);
        parts.push({ inline_data: { mime_type: mime, data } });
      }
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio } },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new ProviderError(json?.error?.message || `Gemini returned ${res.status}`, res.status >= 500 || res.status === 429);
      const out = json?.candidates?.[0]?.content?.parts?.find((p: { inlineData?: unknown; inline_data?: unknown }) => p.inlineData || p.inline_data);
      const inline = out?.inlineData ?? out?.inline_data;
      if (!inline?.data) throw new ProviderError(json?.candidates?.[0]?.finishReason ? `Gemini declined: ${json.candidates[0].finishReason}` : "Gemini returned no image");
      return { image: `data:${inline.mimeType ?? inline.mime_type ?? "image/png"};base64,${inline.data}`, model };
    },
  };
};

export function getProvider(): ImageProvider | null {
  const forced = process.env.IMAGE_PROVIDER?.toLowerCase();
  if (forced === "mock") return null;
  const ok = process.env.OPENAI_API_KEY;
  const gk = process.env.GEMINI_API_KEY;
  if (forced === "openai" && ok) return openai(ok);
  if (forced === "gemini" && gk) return gemini(gk);
  if (!forced) {
    if (ok) return openai(ok);
    if (gk) return gemini(gk);
  }
  return null;
}

export function providerInfo(): ProviderInfo {
  return getProvider()?.info ?? { provider: "mock", model: null, supportsReferences: false };
}
