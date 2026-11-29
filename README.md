# Shaadi Posters — V0

An AI wedding poster studio for Indian couples. Wedding details go in, and art-directed posters come out in the style of cult Bollywood hoardings, riso gig flyers, archive prints, front pages, Y2K sticker sheets or art-school covers. Those posters then extend into a coordinated campaign.

## Run it

Requires Node 20+. (On this machine Node 22 was installed user-locally at `~/.local/node`; add it to PATH first.)

```bash
export PATH="$HOME/.local/node/bin:$PATH"
npm install
npm run dev            # http://localhost:3000
```

`npm run dev:local` (`scripts/dev.mjs`) starts the dev server even when `node` isn't on PATH (Turbopack spawns `node` workers by name). The Claude preview config uses it on port 3100.

### Image generation

Without keys the app runs in **mock mode**: the server returns no image, and every concept is clearly labelled *Mock artwork · procedural*. The artwork is drawn in the browser by the poster engine. To use a real provider, copy `.env.example` to `.env.local` and set one of these:

| Provider | Env | Reference images |
|---|---|---|
| OpenAI (`gpt-image-2` default, `OPENAI_IMAGE_MODEL` to change) | `OPENAI_API_KEY` | sent to `/v1/images/edits` as `image[]` files |
| Google Gemini (`gemini-2.5-flash-image` default) | `GEMINI_API_KEY` | sent as `inline_data` parts |

Keys are read only in `lib/server/providers.ts` (marked `server-only`). OpenAI generation is tested end to end with `gpt-image-2` (text-to-image; the reference-image edits path and Gemini are not yet verified). The error path is also tested (an invalid OpenAI key surfaces its error honestly in the UI).

## How it works

```
app/
  page.tsx                 landing + gallery
  explore/[direction]      a direction's three concepts, palettes, formats
  studio/new               creates a project, redirects
  studio/[id]              Details → Direction → Brief → Concepts → Editor → Campaign
  projects                 saved projects
  api/generate             provider abstraction endpoint (GET = provider info)
  dev/posters              QA sheet: every direction × concept × format
lib/
  types.ts                 WeddingProject data model
  store.ts                 ProjectRepository (IndexedDB) + autosaving useProject hook
  directions.ts            the six creative directions: palettes, font pairings, concept blueprints, art prompts
  languages.ts             10 languages → scripts → fonts that actually contain those glyphs
  references.ts            upload, downscale, palette sampling
  generation/prompt.ts     art-direction prompt builder (artwork only, never text)
  generation/client.ts     client request + honest result mapping
  server/providers.ts      OpenAI / Gemini adapters
  poster/content.ts        what a poster may print (always the couple's own data)
  poster/measure.ts        canvas text measurement for fit-to-width titles; font loading
  poster/imagefx.ts        duotone / B&W / halftone photo treatments baked on canvas
  export.ts                SVG → PNG/JPG with the exact font files inlined
components/poster/
  Poster.tsx               renderer: picks a layout per direction × treatment
  kit.tsx                  primitives: type, grain, folk flowers, parrots, lotus, skylines, stickers…
  layouts/*.tsx            18 layouts, each adapting to poster 3:4, square, 4:5 and 9:16
```

**OpenAI style presets.** Goddess Energy, Retro Bollywood and Cult Icon are directions with a `preset` (`lib/directions.ts`): a fully written art-direction brief plus preset-specific negatives. Their three concept slots are the preset variations (Divine / Romantic / Rebellious, Lost Cinema / Classic Romance / Comedy of Errors, Monochrome / Pop Culture / Underground). `buildPrompt` assembles base → style → variation → couple's brief → subjects → identity/style references (by image position) → output format → shared no-text rules. `/dev/posters` → "show prompts" displays the exact prompt for every direction and variation.

**Text is never generated.** The model only paints artwork, with a negative prompt against any lettering. Names, dates and venues are live SVG text layered on top, set in self-hosted OFL fonts (`public/fonts`, fetched by `npm run fonts`). Indian-language text uses a script-specific face per direction (e.g. Rozha One / Yatra One / Teko for Devanagari, Baloo × and Noto Serif × for Tamil, Telugu, Kannada, Bengali, Gujarati, Malayalam and Gurmukhi). Names are never auto-transliterated. The couple types the native-script spelling themselves.

**Persistence** is IndexedDB in this browser, behind the `ProjectRepository` interface, so a backend can replace it without UI changes.

## V0 status

Works (tested in the browser): landing, gallery, direction explorer, project creation, details with multiple events, 10-language mixing, reference upload / retag / replace / remove, direction choice, creative brief, three distinct concepts, variations, the editor (details, direction switch, text, colour including a palette sampled from references, type, photo treatment, zoom/fit, format preview), autosave and reopen, PNG/JPG export at 1–3×, the campaign (main, save-the-date, one poster per configured event, WhatsApp 4:5, Story 9:16, thank-you), mobile layouts, and honest provider-error and interrupted-generation states.

Not done / known limits:
- Real AI generation is untested (see above). AI artwork is reused across campaign formats rather than regenerated per aspect ratio.
- Without background removal, portrait photos are masked into shapes (arch, torn paper, frames), not cut out.
- Projects live in one browser. No accounts or sync.
- "Download all" triggers one download per asset (no zip).

## Interactive wedding websites

Each cult poster (Golden Era, Pyaar, Stri) also exists as a mobile-first microsite in four chapters: the living poster → our story (dated moments with photos, then a swipeable photo gallery with a lightbox) → the ceremonies → an RSVP that's part of the artwork. The story is themed per template: film stills and a contact sheet (Golden Era), a storyboard on a film reel (Pyaar), gold-mounted arches (Stri).

| Route | What |
|---|---|
| `/templates/interactive/{golden-era,pyaar,stri}` | live demos with the sample wedding (Meera & Kabir) |
| `/website?template=…` | builder: template, personalisation (prefilled from your poster), ceremonies (Indian or Western set), RSVP settings, mobile/desktop preview, share link |
| `/invite/{slug}?d=…` | the shareable invitation; Open Graph title/description come from the link, thumbnail from `public/og/{theme}.jpg` |

Architecture: `lib/invite/types.ts` (one `InviteData` for every theme) · `lib/invite/data.ts` (sample, calendar .ics, share, link encoding, local storage) · `components/invite/engine.tsx` (GSAP + ScrollTrigger setup with reduced-motion, music, RSVP state, share actions) · `components/invite/themes/*` (each theme owns its palette, type, layers, timelines, RSVP design and confirmation: rubber stamp / torn ticket stub / wax seal).

Sample story photos in `public/invite/story/` are AI-generated "moments" without faces (chai, kites, tickets…), so they never pretend to be a real couple. Layers are real, separate assets in `public/invite/` (WebP): people-only portraits of the fictional sample couple, and individual lotus / rose / peony / jasmine cut-outs, so flowers animate independently. Pyaar's folk flowers are vector.

Honest limits (no backend yet): the share link carries all text but not photos — a couple's own portrait shows only on the device that published it; RSVPs are labelled demo replies kept in the guest's browser. Music is the couple's track URL, or a softly generated tanpura drone, and only ever starts on a tap.
