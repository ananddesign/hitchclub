import Link from "next/link";
import { SamplePoster } from "@/components/cult/SamplePoster";
import { SiteHeader, Wordmark } from "@/components/ui/SiteHeader";
import { CULT_TEMPLATES } from "@/lib/cult";
import { INVITE_THEMES } from "@/lib/invite/themes";

export default function Landing() {
  return (
    <main className="overflow-x-hidden">
      <SiteHeader />

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-6 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-10">
        <div className="relative z-10">
          <p className="eyebrow mb-6">An independent wedding poster studio · Est. 2026</p>
          <h1 className="font-display text-[clamp(3.4rem,9vw,7.6rem)] font-black uppercase leading-[0.86] tracking-[-0.01em]">
            Your wedding
            <br />
            deserves a <span className="font-serif text-[1.08em] font-normal normal-case italic tracking-normal text-sindoor">cult classic.</span>
          </h1>
          <p className="mt-7 max-w-md text-lg leading-relaxed text-ink-2">
            Turn the two of you into a cult poster — a golden-era magazine cover, a lost Bollywood classic, or a floral editorial — and, if you like, a live wedding website in the same design.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/create" className="btn-primary px-6 py-3 text-[15px]">
              Create a poster or website →
            </Link>
            <Link href="#gallery" className="btn-ghost px-6 py-3 text-[15px]">
              See the designs
            </Link>
          </div>
          <p className="mt-6 max-w-sm text-[13px] text-mute">
            Your photo is cut out on your device and used exactly as it is — the AI never redraws your faces. Names, dates and venues are typeset from what you type.
          </p>
        </div>

        <div className="relative mx-auto h-[min(118vw,640px)] w-full max-w-[560px]">
          <div className="absolute left-[0%] top-[10%] w-[47%] -rotate-[7deg]">
            <SamplePoster template="pyaar" className="poster-shadow" />
          </div>
          <div className="absolute right-[0%] top-[6%] w-[47%] rotate-[6deg]">
            <SamplePoster template="stri" className="poster-shadow" />
          </div>
          <div className="absolute left-1/2 top-1/2 w-[56%] -translate-x-1/2 -translate-y-[44%] -rotate-[1.5deg]">
            <SamplePoster template="golden-era" className="poster-shadow" />
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="border-y border-ink/15 bg-ink py-3 text-paper">
        <div className="flex gap-10 whitespace-nowrap px-4 font-display text-xl font-black uppercase tracking-wide sm:justify-center">
          {["Now showing", "Golden era", "Housefull", "Pyaar", "One night only", "Stri", "Coming soon"].map((t, i) => (
            <span key={t} className={i % 2 ? "font-serif text-2xl font-normal normal-case italic text-haldi" : ""}>
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Designs: every cult design comes as a poster AND a live website */}
      <section id="gallery" className="mx-auto max-w-7xl scroll-mt-6 px-4 py-20 sm:px-8">
        <span id="websites" className="relative -top-6 block" aria-hidden />
        <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow mb-3">Three cult designs · poster or live website</p>
            <h2 className="max-w-2xl font-serif text-5xl leading-[1.02] sm:text-6xl">
              Pick one. <em className="text-sindoor">Star in it.</em>
            </h2>
          </div>
          <p className="max-w-sm text-ink-2">
            Every design comes two ways: a print-ready poster, and a live website your guests open on WhatsApp. Same lettering, same artwork, same you.
          </p>
        </div>
        <div className="grid gap-x-8 gap-y-20 sm:grid-cols-3">
          {CULT_TEMPLATES.filter((t) => t.section === "cult").map((t, i) => {
            const site = INVITE_THEMES.find((x) => x.id === t.id);
            return (
              <article key={t.id} className="flex flex-col">
                {/* the poster, with its live website in a phone beside it */}
                <div className="relative pb-[16%] pr-[16%]">
                  <Link href={`/create?template=${t.id}`} className="group block" aria-label={`Make the ${t.name} poster`}>
                    <SamplePoster template={t.id} className="poster-shadow transition duration-300 group-hover:-translate-y-1 group-hover:rotate-[-0.6deg]" />
                  </Link>
                  {site && (
                    <Link
                      href={`/templates/interactive/${t.id}`}
                      aria-label={`Open the ${t.name} live website`}
                      className="absolute bottom-0 right-0 block overflow-hidden rounded-[22px] border-[6px] border-ink bg-black shadow-2xl transition duration-300 [--s:0.34] hover:-translate-y-1 sm:[--s:0.22] md:[--s:0.27] lg:[--s:0.37] xl:[--s:0.4]"
                      style={{ width: "calc(390px * var(--s) + 12px)", height: "calc(844px * var(--s) + 12px)" }}
                    >
                      <iframe
                        title={`${t.name} live website`}
                        src={`/templates/interactive/${t.id}`}
                        loading="lazy"
                        tabIndex={-1}
                        aria-hidden
                        className="pointer-events-none origin-top-left"
                        style={{ width: 390, height: 844, transform: "scale(var(--s))", border: 0 }}
                      />
                    </Link>
                  )}
                </div>
                <div className="mt-6 flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-3xl">{t.name}</h3>
                  <span className="eyebrow shrink-0">0{i + 1}</span>
                </div>
                <p className="mt-1 flex-1 text-[15px] text-ink-2">{t.blurb}</p>
                {site && <p className="mt-2 text-[12px] uppercase tracking-[0.14em] text-mute">Website · {site.chapters.join(" · ")}</p>}
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Link href={`/create?template=${t.id}`} className="btn-primary px-3 text-[13px]">
                    Make the poster
                  </Link>
                  <Link href={`/website?template=${t.id}`} className="btn bg-haldi px-3 text-[13px] text-ink hover:bg-ink hover:text-paper">
                    Make the website
                  </Link>
                </div>
                <Link href={`/templates/interactive/${t.id}`} className="mt-3 text-center text-[13px] text-ink-2 underline underline-offset-4 hover:text-ink">
                  Open the live website demo ↗
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Classic invites */}
      <section id="classic" className="border-t border-line bg-paper-2/60">
        <div className="mx-auto max-w-7xl scroll-mt-6 px-4 py-20 sm:px-8">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-3">Collection 02 · Posters & interactive websites</p>
              <h2 className="max-w-2xl font-serif text-5xl leading-[1.02] sm:text-6xl">
                Gold foil, film photos, <em className="text-sindoor">fine thread.</em>
              </h2>
            </div>
            <p className="max-w-sm text-ink-2">
              Softer, more formal invitations: an art-deco garden in gold, a vintage save-the-date card with your own photo, and an embroidered couture invite.
            </p>
          </div>
          <div className="grid items-end gap-x-6 gap-y-14 sm:grid-cols-3">
            {CULT_TEMPLATES.filter((t) => t.section === "classic").map((t, i) => (
              <div key={t.id} className="group block">
                <SamplePoster template={t.id} className="poster-shadow transition duration-300 group-hover:-translate-y-1" />
                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-3xl">{t.name}</h3>
                  <span className="eyebrow shrink-0">0{i + 4}</span>
                </div>
                <p className="mt-1 text-[15px] text-ink-2">{t.blurb}</p>
                <div className="mt-4 flex flex-wrap gap-3 text-sm font-medium text-sindoor">
                  <Link href={`/create?template=${t.id}`}>Make the poster</Link>
                  <Link href={`/templates/interactive/${INVITE_THEMES.find(x => x.poster === t.id)?.id}`}>Live website demo</Link>
                  <Link href={`/website?template=${INVITE_THEMES.find(x => x.poster === t.id)?.id}`}>Personalise website</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-line bg-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-8 lg:grid-cols-3">
          {[
            ["01", "Pick a design", "Three cult designs (each as a poster or a live website) or three classic invites — all with fixed, art-directed layouts."],
            ["02", "Add your details", "Your names, date and venue, a tagline if you like, and a photo of the two of you."],
            ["03", "Download", "We cut you out, add the flowers, set the type, and hand you a print-ready PNG."],
          ].map(([n, t, d]) => (
            <div key={n}>
              <p className="font-display text-5xl font-black text-sindoor">{n}</p>
              <h3 className="mt-3 font-serif text-2xl">{t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{d}</p>
            </div>
          ))}
        </div>
        <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-8">
          <Link href="/create" className="btn-primary px-6 py-3 text-[15px]">
            Create your wedding poster →
          </Link>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-mute sm:px-8">
          <Wordmark small />
          <p>Sample couple “Meera &amp; Kabir” is fictional and AI-generated. Fonts: SIL Open Font License.</p>
        </div>
      </footer>
    </main>
  );
}
