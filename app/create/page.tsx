"use client";

// Personalise a design: the poster fills the screen as a live preview, and a bottom
// sheet asks for one thing at a time. Every keystroke shows up on the poster behind it.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CultPoster } from "@/components/cult/CultPoster";
import { SAMPLE } from "@/components/cult/SamplePoster";
import { CULT_TEMPLATES, cultTemplate, emptyCultData, loadCult, saveCult, type CultData } from "@/lib/cult";
import { downloadBlob, slug, svgToBlob } from "@/lib/export";
import { GROUND } from "@/lib/grounds";
import { POSTER_WEBSITE, posterToWebsite } from "@/lib/handoff";
import { cutOutPeople } from "@/lib/photo-cutout";
import { fileToReference } from "@/lib/references";
import { cx } from "@/lib/util";
import "./create.css";

type Status = { kind: "idle" } | { kind: "busy" } | { kind: "ok"; msg: string } | { kind: "error"; msg: string };
type Step = "names" | "date" | "place" | "photo" | "words" | "account" | "finish";
type Account = { email: string; name: string };

export default function CultCreator() {
  const [data, setData] = useState<CultData>(emptyCultData);
  const [loaded, setLoaded] = useState(false);
  const [ai, setAi] = useState<{ ai: boolean; model: string } | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [exporting, setExporting] = useState(false);
  const [cutting, setCutting] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [folded, setFolded] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [auth, setAuth] = useState({ mode: "signup" as "signup" | "signin", name: "", email: "", password: "", busy: false, error: "" });
  const [toWebsite, setToWebsite] = useState(false);

  useEffect(() => {
    loadCult().then((d) => {
      // "Personalise" links arrive with ?template=…
      const wanted = new URLSearchParams(window.location.search).get("template");
      const pick = CULT_TEMPLATES.some((t) => t.id === wanted) ? (wanted as CultData["template"]) : null;
      if (pick) setData((x) => ({ ...x, template: pick }));
      if (d) {
        const merged = { ...emptyCultData(), ...d, ...(pick ? { template: pick } : {}) };
        setData(merged);
        if (merged.photo && !merged.photoCut) void applyPhoto(merged.photo);
      }
      setLoaded(true);
    });
    fetch("/api/cult").then((r) => r.json()).then(setAi).catch(() => setAi({ ai: false, model: "" }));
    fetch("/api/account").then((r) => r.json()).then((j) => setAccount(j.account)).catch(() => setAccount(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // autosave
  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => void saveCult(data), 300);
    return () => clearTimeout(t);
  }, [data, loaded]);

  // the preview always fits in the space the sheet leaves
  useLayoutEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => rootRef.current?.style.setProperty("--sheet", `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const set = (patch: Partial<CultData>) => setData((d) => ({ ...d, ...patch }));
  const tpl = cultTemplate(data.template);
  const ground = GROUND[data.template];
  const real = !!data.photoCut;
  // What the AI is asked for depends on the template — it never redraws a real photo's faces:
  //  cult:  real photo -> flowers only ("decor"); no photo -> a fictional couple ("subject")
  //  frame: ornaments only ("decor"); the photo isn't used
  //  photo: your photo is the picture (no AI); no photo -> a fictional snapshot ("scene")
  const mode: "decor" | "subject" | "scene" | null =
    tpl.kind === "frame" ? "decor" : tpl.kind === "photo" ? (data.photo ? null : "scene") : real ? (tpl.decor ? "decor" : null) : "subject";
  const needsAi = mode !== null;
  const hasArt = mode === "decor" ? !!data.decor[data.template] : mode ? !!data.cutouts[data.template] : false;
  // Until there's a photo or generated art, preview with labelled sample artwork.
  const preview: CultData = {
    ...data,
    cutouts: real || data.photo ? data.cutouts : { ...SAMPLE.cutouts, ...data.cutouts },
    decor: { ...Object.fromEntries(CULT_TEMPLATES.filter((t) => t.kind === "frame").map((t) => [t.id, SAMPLE.decor[t.id]])), ...data.decor },
  };
  const showingSample = tpl.kind === "frame" ? !data.decor[data.template] : !real && !data.photo && !hasArt;

  const steps: Step[] = ["names", "date", "place", ...(tpl.kind === "frame" ? [] : (["photo"] as Step[])), "words", "account", "finish"];
  const idx = Math.min(stepIdx, steps.length - 1);
  const step = steps[idx];
  const go = (n: number) => {
    setFolded(false);
    setStepIdx(Math.max(0, Math.min(steps.length - 1, n)));
  };
  const next = () => go(idx + 1);
  const back = () => go(idx - 1);
  const onEnter = (e: KeyboardEvent) => e.key === "Enter" && !e.nativeEvent.isComposing && next();

  // move focus to the step's first field
  useEffect(() => {
    if (!loaded || folded) return;
    const t = setTimeout(() => sheetRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true }), 260);
    return () => clearTimeout(t);
  }, [step, loaded, folded]);

  const cycle = (dir: 1 | -1) => {
    const i = CULT_TEMPLATES.findIndex((t) => t.id === data.template);
    set({ template: CULT_TEMPLATES[(i + dir + CULT_TEMPLATES.length) % CULT_TEMPLATES.length].id });
  };

  async function applyPhoto(photo: string) {
    set({ photo, photoCut: null });
    setCutting(true);
    setStatus({ kind: "idle" });
    try {
      const cut = await cutOutPeople(photo);
      setData((d) => (d.photo === photo ? { ...d, photoCut: cut } : d));
      setStatus({ kind: "ok", msg: "Photo cut out. Your faces are used exactly as photographed." });
    } catch (e) {
      setStatus({ kind: "error", msg: e instanceof Error ? `Couldn't cut out the photo: ${e.message}` : "Couldn't cut out the photo." });
    } finally {
      setCutting(false);
    }
  }

  async function generate() {
    setStatus({ kind: "busy" });
    setFolded(true);
    const template = data.template;
    if (!mode) return;
    try {
      const res = await fetch("/api/cult", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ template, mode }) });
      const json = await res.json();
      if (json.status === "ok") {
        const entry = { image: json.image, model: json.model, at: Date.now() };
        setData((d) => (mode === "decor" ? { ...d, decor: { ...d.decor, [template]: entry } } : { ...d, cutouts: { ...d.cutouts, [template]: entry } }));
        setStatus({
          kind: "ok",
          msg: mode === "decor" ? (tpl.kind === "frame" ? "Ornaments painted." : "Flowers painted; your photo is untouched.") : "Artwork painted.",
        });
      } else if (json.status === "mock") setStatus({ kind: "error", msg: json.message });
      else setStatus({ kind: "error", msg: json.message || "Generation failed." });
    } catch {
      setStatus({ kind: "error", msg: "Couldn't reach the server. Check it's running and try again." });
    } finally {
      setFolded(false);
    }
  }

  async function download() {
    if (!svgRef.current) return;
    setExporting(true);
    try {
      const blob = await svgToBlob(svgRef.current, { width: tpl.size.w * 2, height: tpl.size.h * 2, type: "png" });
      downloadBlob(blob, `${slug(`${data.p1}-${data.p2}-${tpl.name}`)}.png`);
    } catch (e) {
      setStatus({ kind: "error", msg: e instanceof Error ? e.message : "Export failed" });
    } finally {
      setExporting(false);
    }
  }

  async function submitAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuth((a) => ({ ...a, busy: true, error: "" }));
    try {
      const res = await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: auth.mode, name: auth.name, email: auth.email, password: auth.password }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Couldn't sign you in.");
      setAccount(json.account);
      setAuth((a) => ({ ...a, busy: false, password: "" }));
      next();
    } catch (err) {
      setAuth((a) => ({ ...a, busy: false, error: err instanceof Error ? err.message : "Couldn't sign you in." }));
    }
  }

  async function signOut() {
    await fetch("/api/account", { method: "DELETE" }).catch(() => {});
    setAccount(null);
  }

  async function buildWebsite() {
    setToWebsite(true);
    try {
      // names, date, venue, line and the cut-out photo all carry over
      await saveCult(data);
      await posterToWebsite(data, data.template);
      router.push(`/website?template=${POSTER_WEBSITE[data.template]}`);
    } catch {
      setToWebsite(false);
      setStatus({ kind: "error", msg: "Couldn't open the website builder. Please try again." });
    }
  }

  const aiLabel =
    status.kind === "busy"
      ? "Painting… (about 30–60s)"
      : mode === "decor"
        ? tpl.kind === "frame"
          ? hasArt ? "Repaint the ornaments" : "Paint the ornaments"
          : hasArt ? "Repaint the flowers" : "Paint the flowers"
        : mode === "scene"
          ? hasArt ? "New sample photo" : "Paint a sample photo"
          : hasArt ? "Repaint the artwork" : "Paint the artwork";

  const Q: Record<Step, { q: string; hint?: string; body: ReactNode; optional?: boolean; done?: boolean }> = {
    names: {
      q: "Who’s getting married?",
      done: !!(data.p1.trim() && data.p2.trim()),
      body: (
        <div className="cr-row">
          <input data-autofocus className="cr-input" placeholder="First name" value={data.p1} onChange={(e) => set({ p1: e.target.value })} onKeyDown={onEnter} aria-label="Partner 1" autoComplete="off" />
          <span className="cr-amp">&amp;</span>
          <input className="cr-input" placeholder="First name" value={data.p2} onChange={(e) => set({ p2: e.target.value })} onKeyDown={onEnter} aria-label="Partner 2" autoComplete="off" />
        </div>
      ),
    },
    date: {
      q: "When’s the big day?",
      done: !!data.date,
      body: <input data-autofocus className="cr-input" type="date" value={data.date} onChange={(e) => set({ date: e.target.value })} onKeyDown={onEnter} aria-label="Wedding date" />,
    },
    place: {
      q: "Where will it be?",
      hint: "Venue, city",
      done: !!data.place.trim(),
      body: <input data-autofocus className="cr-input" placeholder="Haveli Rang Mahal, Jaipur" value={data.place} onChange={(e) => set({ place: e.target.value })} onKeyDown={onEnter} aria-label="Venue and city" />,
    },
    photo: {
      q: "A photo of you two",
      optional: true,
      done: !!data.photo,
      hint:
        tpl.kind === "photo"
          ? "Your photo becomes the picture, exactly as it is. Best: both of you, full length."
          : "Cut out on this device and used as-is; the AI never redraws your faces. Best: waist-up, plain background.",
      body: (
        <div className="cr-photo">
          {data.photo ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={data.photo} alt="Your photo" />
              <div>
                <p className="cr-small">{cutting ? "Cutting you out of the photo…" : real ? "Cut out and placed on your poster." : " "}</p>
                <div className="cr-links">
                  <button type="button" onClick={() => fileRef.current?.click()}>Replace</button>
                  <button type="button" onClick={() => set({ photo: null, photoCut: null })}>Remove</button>
                </div>
              </div>
            </>
          ) : (
            <button type="button" data-autofocus className="cr-drop" onClick={() => fileRef.current?.click()}>
              <span>＋</span> Upload a photo
            </button>
          )}
        </div>
      ),
    },
    words: {
      q: "Anything you’d like it to say?",
      optional: true,
      done: !!(data.tagline.trim() || data.title.trim()),
      body: (
        <div className="cr-stack">
          <input
            data-autofocus
            className="cr-input"
            placeholder={tpl.defaultTagline || "A line of your own"}
            value={data.tagline}
            onChange={(e) => set({ tagline: e.target.value })}
            onKeyDown={onEnter}
            aria-label={tpl.id === "celestial" ? "Invite line" : "Tagline"}
          />
          <input
            className="cr-input cr-input-sm"
            placeholder={tpl.id === "celestial" ? "Opening line · Together with their families" : tpl.id === "polaroid" ? "Heading · Save the Date" : "Big title · your names, or प्यार, শুভ বিবাহ…"}
            value={data.title}
            onChange={(e) => set({ title: e.target.value })}
            onKeyDown={onEnter}
            aria-label="Big title"
          />
        </div>
      ),
    },
    account: {
      q: data.p1 && data.p2 ? `${data.p1} & ${data.p2}, it’s ready.` : "Your poster is ready.",
      done: !!account,
      hint: account ? undefined : auth.mode === "signup" ? "Create your free account to save it, download it and make your live website." : "Welcome back. Sign in to save your poster.",
      body: account ? (
        <div className="cr-stack">
          <p className="cr-signed">
            Signed in as <strong>{account.name || account.email}</strong>
            <button type="button" onClick={signOut}>Not you?</button>
          </p>
          <button type="button" data-autofocus className="cr-btn cr-btn-primary" onClick={next}>
            Continue
          </button>
        </div>
      ) : (
        <form className="cr-stack" onSubmit={submitAuth}>
          {auth.mode === "signup" && (
            <input data-autofocus className="cr-input cr-input-sm" placeholder="Your name" value={auth.name} onChange={(e) => setAuth({ ...auth, name: e.target.value })} autoComplete="name" aria-label="Your name" />
          )}
          <input
            data-autofocus={auth.mode === "signin" || undefined}
            className="cr-input cr-input-sm"
            type="email"
            placeholder="Email"
            value={auth.email}
            onChange={(e) => setAuth({ ...auth, email: e.target.value })}
            autoComplete="email"
            aria-label="Email"
            required
          />
          <input
            className="cr-input cr-input-sm"
            type="password"
            placeholder={auth.mode === "signup" ? "Choose a password (8+ characters)" : "Password"}
            value={auth.password}
            onChange={(e) => setAuth({ ...auth, password: e.target.value })}
            autoComplete={auth.mode === "signup" ? "new-password" : "current-password"}
            aria-label="Password"
            minLength={8}
            required
          />
          {auth.error && <p className="cr-small cr-err" role="alert">{auth.error}</p>}
          <button type="submit" className="cr-btn cr-btn-primary" disabled={auth.busy}>
            {auth.busy ? "One moment…" : auth.mode === "signup" ? "Create account & save" : "Sign in & save"}
          </button>
          <p className="cr-small cr-switch">
            {auth.mode === "signup" ? "Already have an account?" : "New to Hitchclub?"}{" "}
            <button type="button" onClick={() => setAuth({ ...auth, mode: auth.mode === "signup" ? "signin" : "signup", error: "" })}>
              {auth.mode === "signup" ? "Sign in" : "Create an account"}
            </button>
          </p>
        </form>
      ),
    },
    finish: {
      q: "Now, your live wedding website",
      hint: "Turn this design into a 3D website your guests open on their phones: your story and photos, every ceremony, directions, and RSVPs. Your details carry over.",
      body: (
        <div className="cr-stack">
          <button type="button" data-autofocus className="cr-btn cr-btn-primary" disabled={toWebsite} onClick={buildWebsite}>
            {toWebsite ? "Opening the builder…" : "Create my 3D website →"}
          </button>
          <button type="button" className="cr-btn cr-btn-secondary" disabled={exporting} onClick={download}>
            {exporting ? "Rendering…" : "Download poster PNG"}
          </button>
          {needsAi && (
            <button type="button" className="cr-textbtn" disabled={status.kind === "busy" || cutting || ai?.ai === false} onClick={generate}>
              {aiLabel}
            </button>
          )}
          {showingSample && <p className="cr-small">{tpl.kind === "frame" ? "The poster shows sample ornaments; paint your own any time." : "The poster shows a sample couple until you add a photo or paint artwork."}</p>}
          {ai?.ai === false && needsAi && <p className="cr-small">Artwork painting needs an OpenAI key on the server.</p>}
        </div>
      ),
    },
  };
  const cur = Q[step];

  return (
    <div ref={rootRef} className={cx("cr", ground.light && "cr-light")} style={{ background: ground.bg }}>
      <header className="cr-top">
        <Link href="/" className="cr-logo" aria-label="Hitchclub home">hitchclub</Link>
        <div className="cr-design" aria-label="Design">
          <button type="button" onClick={() => cycle(-1)} aria-label="Previous design">←</button>
          <span>{tpl.name}</span>
          <button type="button" onClick={() => cycle(1)} aria-label="Next design">→</button>
        </div>
        <span className="cr-top-gap" />
      </header>

      <main className="cr-stage" onClick={() => folded || setFolded(true)}>
        <div className="cr-poster" style={{ aspectRatio: `${tpl.size.w} / ${tpl.size.h}`, "--hw": tpl.size.h / tpl.size.w } as React.CSSProperties}>
          {loaded && <CultPoster ref={svgRef} data={preview} className="block h-full w-full" />}
          {showingSample && <span className="cr-tag">{tpl.kind === "frame" ? "Sample ornaments" : "Sample couple"}</span>}
          {status.kind === "busy" && <div className="cr-busy">Painting your poster…</div>}
        </div>
      </main>

      <section ref={sheetRef} className={cx("cr-sheet", folded && "is-folded")} aria-label="Personalise">
        <button type="button" className="cr-handle" onClick={() => setFolded(!folded)} aria-label={folded ? "Open the editor" : "Show the full preview"} aria-expanded={!folded} />
        <div className="cr-progress" aria-hidden>
          {steps.map((s, i) => (
            <button key={s} type="button" className={cx(i <= idx && "is-on")} onClick={() => (account || steps[i] !== "finish") && go(i)} tabIndex={-1} />
          ))}
        </div>
        <p className="cr-count">
          {idx + 1} of {steps.length}
          {cur.optional && " · optional"}
        </p>
        <h1 className="cr-q" onClick={() => folded && setFolded(false)}>{cur.q}</h1>
        <div className="cr-body" key={step}>
          {cur.hint && <p className="cr-hint">{cur.hint}</p>}
          {cur.body}
          {status.kind === "ok" && (step === "photo" || step === "finish") && <p className="cr-small cr-ok">{status.msg}</p>}
          {status.kind === "error" && <p className="cr-small cr-err" role="alert">{status.msg}</p>}
        </div>
        <div className="cr-nav">
          <button type="button" className="cr-back" onClick={back} disabled={idx === 0}>
            ← Back
          </button>
          {step !== "finish" && step !== "account" && (
            <button type="button" className="cr-btn cr-btn-primary cr-next" onClick={next}>
              {cur.optional && !cur.done ? "Skip" : "Next"} →
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            try {
              const ref = await fileToReference(f, "portrait");
              await applyPhoto(ref.dataUrl);
            } catch (err) {
              setStatus({ kind: "error", msg: err instanceof Error ? err.message : "Couldn't read that image" });
            }
          }}
        />
      </section>
    </div>
  );
}
