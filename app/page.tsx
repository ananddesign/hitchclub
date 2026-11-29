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
            Turn the two of you into a cult poster — a golden-era magazine cover, a lost Bollywood classic, or a floral editorial.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/create" className="btn-primary px-6 py-3 text-[15px]">
              Create your wedding poster →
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

      {/* Gallery */}
      <section id="gallery" className="mx-auto max-w-7xl scroll-mt-6 px-4 py-20 sm:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow mb-3">Three cult posters</p>
            <h2 className="max-w-2xl font-serif text-5xl leading-[1.02] sm:text-6xl">
              Pick one. <em className="text-sindoor">Star in it.</em>
            </h2>
          </div>
          <p className="max-w-sm text-ink-2">Each poster has a fixed, art-directed layout. Your names, date and photo drop into it — nothing drifts.</p>
        </div>
        <div className="grid gap-x-6 gap-y-14 sm:grid-cols-3">
          {CULT_TEMPLATES.filter((t) => t.section === "cult").map((t, i) => (
            <Link key={t.id} href={`/create?template=${t.id}`} className="group block">
              <SamplePoster template={t.id} className="poster-shadow transition duration-300 group-hover:-translate-y-1 group-hover:rotate-[-0.6deg]" />
              <div className="mt-5 flex items-baseline justify-between gap-4">
                <h3 className="font-serif text-3xl">{t.name}</h3>
                <span className="eyebrow shrink-0">0{i + 1}</span>
              </div>
              <p className="mt-1 text-[15px] text-ink-2">{t.blurb}</p>
              <p className="mt-3 text-sm font-medium text-sindoor">Use this poster →</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Classic invites */}
      <section id="classic" className="border-t border-line bg-paper-2/60">
        <div className="mx-auto max-w-7xl scroll-mt-6 px-4 py-20 sm:px-8">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-3">Classic invites</p>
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
              <Link key={t.id} href={`/create?template=${t.id}`} className="group block">
                <SamplePoster template={t.id} className="poster-shadow transition duration-300 group-hover:-translate-y-1" />
                <div className="mt-5 flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-3xl">{t.name}</h3>
                  <span className="eyebrow shrink-0">0{i + 4}</span>
                </div>
                <p className="mt-1 text-[15px] text-ink-2">{t.blurb}</p>
                <p className="mt-3 text-sm font-medium text-sindoor">Use this invite →</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive websites */}
      <section id="websites" className="scroll-mt-6 bg-ink text-paper">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-3 !text-haldi">Interactive websites · new</p>
              <h2 className="max-w-2xl font-serif text-5xl leading-[1.02] sm:text-6xl">
                Your poster, <em className="text-haldi">coming alive.</em>
              </h2>
            </div>
            <p className="max-w-sm text-paper/70">
              Three-chapter wedding microsites made for WhatsApp: the poster in motion, your ceremonies, and an RSVP that's part of the artwork.
            </p>
          </div>
          <div className="grid gap-x-8 gap-y-14 md:grid-cols-3">
            {INVITE_THEMES.map((t) => (
              <article key={t.id}>
                <div className="mx-auto w-[230px] overflow-hidden rounded-[30px] border-[8px] border-paper/90 bg-black shadow-2xl" style={{ height: 230 * (844 / 390) + 16 }}>
                  <iframe
                    title={`${t.name} live preview`}
                    src={`/templates/interactive/${t.id}`}
                    loading="lazy"
                    tabIndex={-1}
                    aria-hidden
                    className="pointer-events-none origin-top-left"
                    style={{ width: 390, height: 844, transform: `scale(${214 / 390})`, border: 0 }}
                  />
                </div>
                <div className="mt-6 flex items-baseline justify-between gap-4">
                  <h3 className="font-serif text-3xl">{t.name}</h3>
                  <span className="eyebrow !text-paper/60">Website</span>
                </div>
                <p className="mt-1 text-[13px] uppercase tracking-[0.14em] text-paper/60">{t.chapters.join(" · ")}</p>
                <p className="mt-3 text-[15px] text-paper/80">{t.blurb}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={`/templates/interactive/${t.id}`} className="btn border border-paper/40 text-paper hover:border-paper">
                    Open live demo ↗
                  </Link>
                  <Link href={`/website?template=${t.id}`} className="btn bg-haldi text-ink hover:bg-paper">
                    Use this website
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-line bg-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-8 lg:grid-cols-3">
          {[
            ["01", "Pick a design", "Three cult posters or three classic invites — each with a fixed, art-directed layout."],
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
