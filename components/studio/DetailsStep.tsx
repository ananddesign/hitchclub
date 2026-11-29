"use client";

import { Poster } from "@/components/poster/Poster";
import { LANGUAGES, langInfo } from "@/lib/languages";
import { detailsComplete, EVENT_KINDS, newEvent, previewConcept } from "@/lib/project";
import type { LanguageCode, LanguageMix, WeddingEvent } from "@/lib/types";
import { Field, PosterBox, StepIntro, type StepProps } from "./shared";

export function DetailsStep({ project, update, go }: StepProps) {
  const p = project;
  const set = <K extends keyof typeof p>(k: K, v: (typeof p)[K]) => update((x) => ({ ...x, [k]: v }));
  const setEvent = (id: string, patch: Partial<WeddingEvent>) =>
    update((x) => ({ ...x, events: x.events.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const lang = langInfo(p.language.secondary);
  const ok = detailsComplete(p);

  return (
    <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0">
        <StepIntro n="01" title={<>Tell us the <em className="text-sindoor">story.</em></>} sub="Only what goes on the posters. Everything is typeset exactly as you write it." />

        <section className="space-y-5">
          <h2 className="font-serif text-2xl">The couple</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Partner 1">
              <input className="field" value={p.couple.partner1} placeholder="e.g. Meera" onChange={(e) => set("couple", { ...p.couple, partner1: e.target.value })} />
            </Field>
            <Field label="Partner 2">
              <input className="field" value={p.couple.partner2} placeholder="e.g. Kabir" onChange={(e) => set("couple", { ...p.couple, partner2: e.target.value })} />
            </Field>
          </div>
        </section>

        <section className="mt-10 space-y-5">
          <h2 className="font-serif text-2xl">The wedding</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Wedding date">
              <input type="date" className="field" value={p.wedding.date} onChange={(e) => set("wedding", { ...p.wedding, date: e.target.value })} />
            </Field>
            <Field label="City">
              <input className="field" value={p.wedding.city} placeholder="e.g. Pune" onChange={(e) => set("wedding", { ...p.wedding, city: e.target.value })} />
            </Field>
            <Field label="Venue">
              <input className="field" value={p.wedding.venue} placeholder="e.g. The Old Mill" onChange={(e) => set("wedding", { ...p.wedding, venue: e.target.value })} />
            </Field>
          </div>
          <Field label="Tagline (optional)" hint="A line for the poster — a film tagline, a joke, a promise.">
            <input className="field" value={p.wedding.tagline ?? ""} placeholder="e.g. Coming soon to a mandap near you" onChange={(e) => set("wedding", { ...p.wedding, tagline: e.target.value })} />
          </Field>
        </section>

        <section className="mt-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-serif text-2xl">Functions</h2>
            <div className="flex flex-wrap gap-1.5">
              {EVENT_KINDS.map((k) => (
                <button key={k.kind} className="chip" onClick={() => set("events", [...p.events, newEvent(k.kind, p.wedding.date)])}>
                  + {k.label}
                </button>
              ))}
            </div>
          </div>
          {p.events.length === 0 && <p className="rounded-md border border-dashed border-line p-6 text-center text-sm text-mute">No functions yet. Add the ones you want posters for.</p>}
          <div className="space-y-3">
            {p.events.map((e) => (
              <div key={e.id} className="rounded-lg border border-line bg-card p-4">
                <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr_1fr]">
                  <Field label="Event name">
                    <input className="field" value={e.name} placeholder="e.g. Cocktail night" onChange={(ev) => setEvent(e.id, { name: ev.target.value })} />
                  </Field>
                  <Field label="Date">
                    <input type="date" className="field" value={e.date} onChange={(ev) => setEvent(e.id, { date: ev.target.value })} />
                  </Field>
                  <Field label="Time">
                    <input className="field" value={e.time} placeholder="e.g. 7 PM onwards" onChange={(ev) => setEvent(e.id, { time: ev.target.value })} />
                  </Field>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
                  <Field label="Venue">
                    <input className="field" value={e.venue} placeholder="Defaults to the wedding venue" onChange={(ev) => setEvent(e.id, { venue: ev.target.value })} />
                  </Field>
                  <Field label="Description (optional)">
                    <input className="field" value={e.description ?? ""} placeholder="Dress code, a note…" onChange={(ev) => setEvent(e.id, { description: ev.target.value })} />
                  </Field>
                  <button className="btn-ghost btn-sm h-[42px]" onClick={() => set("events", p.events.filter((x) => x.id !== e.id))} aria-label={`Remove ${e.name || "event"}`}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 space-y-5">
          <h2 className="font-serif text-2xl">Language</h2>
          <div>
            <span className="label">Indian language to mix in (optional)</span>
            <div className="flex flex-wrap gap-1.5">
              <button className="chip" data-on={!p.language.secondary} onClick={() => set("language", { ...p.language, secondary: null, mix: "english" })}>
                English only
              </button>
              {LANGUAGES.filter((l) => l.code !== "en").map((l) => (
                <button
                  key={l.code}
                  className="chip"
                  data-on={p.language.secondary === l.code}
                  onClick={() =>
                    set("language", {
                      ...p.language,
                      secondary: l.code as LanguageCode,
                      mix: p.language.mix === "english" ? "bilingual" : p.language.mix,
                      nativeTitle: l.weddingWord,
                    })
                  }
                >
                  <span>{l.label}</span>
                  <span className="opacity-60">{l.endonym}</span>
                </button>
              ))}
            </div>
          </div>
          {p.language.secondary && (
            <div className="space-y-4 rounded-lg border border-line bg-card p-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["bilingual", `English-led, ${lang.label} accents`],
                    ["native-led", `${lang.label}-led, English support`],
                  ] as [LanguageMix, string][]
                ).map(([m, l]) => (
                  <button key={m} className="chip" data-on={p.language.mix === m} onClick={() => set("language", { ...p.language, mix: m })}>
                    {l}
                  </button>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label={`Title word in ${lang.label}`} hint={`Suggested: ${lang.weddingWord}. Edit freely.`}>
                  <input className="field text-lg" lang={lang.code} value={p.language.nativeTitle ?? ""} placeholder={lang.weddingWord} onChange={(e) => set("language", { ...p.language, nativeTitle: e.target.value })} />
                </Field>
                <Field label={`Partner 1 in ${lang.endonym}`}>
                  <input className="field text-lg" lang={lang.code} value={p.couple.partner1Native ?? ""} placeholder="Type it yourself" onChange={(e) => set("couple", { ...p.couple, partner1Native: e.target.value })} />
                </Field>
                <Field label={`Partner 2 in ${lang.endonym}`}>
                  <input className="field text-lg" lang={lang.code} value={p.couple.partner2Native ?? ""} placeholder="Type it yourself" onChange={(e) => set("couple", { ...p.couple, partner2Native: e.target.value })} />
                </Field>
              </div>
              <p className="text-[12px] text-mute">
                We never auto-transliterate names — spellings are personal. Leave the native-script names blank and posters will use your English names with a {lang.label} title.
              </p>
            </div>
          )}
        </section>

        <div className="mt-12 flex items-center justify-between border-t border-line pt-6">
          <p className="text-sm text-mute">{ok ? "Looking good." : "Both names and a wedding date are needed to continue."}</p>
          <button className="btn-primary" disabled={!ok} onClick={() => go(p.direction ? "brief" : "direction")}>
            {p.direction ? "Continue to brief →" : "Choose a direction →"}
          </button>
        </div>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-24">
          <p className="eyebrow mb-3">Live preview</p>
          <PosterBox className="poster-shadow">
            <Poster project={p} concept={previewConcept(p.direction ?? "bollywood", "type", 13)} className="block h-full w-full" />
          </PosterBox>
          <p className="mt-3 text-[12px] text-mute">A first look in {p.direction ? "your chosen direction" : "Bollywood Reimagined"}. You’ll pick the real style next.</p>
        </div>
      </aside>
    </div>
  );
}
