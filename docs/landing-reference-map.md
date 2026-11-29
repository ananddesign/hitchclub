# Landing page: section-by-section reference map

Reference: https://2authenticators.co/ (studied in Chrome at 1440 × 900 and 390 × 844, 29 Nov 2026).
Measurements are from the live DOM at a 1440 × 659 viewport (computed styles plus bounding boxes), and from screenshots taken every ~600 px of scroll.
The reference's code and assets were not copied. All motion here was re-implemented with GSAP and ScrollTrigger.

## Global system

| Property | Reference | Hitchclub |
| --- | --- | --- |
| Dark canvas | `#1F0808` | `#1F0808` |
| Light canvas | `#F9F4F1` | `#F9F4F1` |
| Accent (buttons, labels) | `#306A5C` green | `#306A5C` (kept: the brief says to follow the reference's colour distribution) |
| Menu panel | `#FFFFFF` | `#FFFFFF` |
| Sans | "Area", 400 for display, 600 for body, 700 for buttons | DM Sans (variable), same weights |
| Serif | "IconeLT", 300 | Oranienbaum (brand face, OFL) |
| Buttons | Uppercase 15 px / 60 px, 700, padding 0 38 px. 4 px chamfered corners via `clip-path`; on hover they grow to 6 px with an overshoot curve, and a pseudo element squashes and expands | Same treatment, re-implemented |
| Scroll | Native scrolling. Scroll-scrubbed timelines, with the 3D product rendered as WebGL video | Native scrolling, GSAP scrub. Layered photographs plus a CSS-3D card with real paper thickness |

## 1 · Opening hero (pinned, about 2.6 viewport heights)

- Header: logo top-left at 38 px. Centre: a serif tagline at about 22 px. Right: a 43 px round account icon, then a white chamfered "MENU" button (112 × 43, 13 px, 700).
  - Mobile: a white header bar with logo, icon and hamburger.
- Headline: two lines at 160 px (11.1 vw), weight 400, line-height 1.2, white, centred, starting just under the header.
  - Every character is a span with a stagger rank (`l1`…`l7`) counted outward from the centre of its line.
- Object: a keyhole-shaped mask (circle over a flared, rounded base), about 18 vw × 52 vh, bottom-centred about 12 px above the fold. It shows a macro of the product.
- Bottom-left: two 13 px uppercase columns at x = 38 and x = 272. Bottom-right: "Scroll" plus a 33 px circled arrow.
- Intro: a blank page, then the dark canvas. Letters rise into place from the centre outward, and the keyhole rises.
- Scroll:
  - Letters leave from the centre outward.
  - The keyhole mask stretches and grows past the viewport edges, so its curved sides stay visible until it covers everything.
  - Inside, the camera pulls back from macro to wider.
  - The header tagline fades.

**Hitchclub change (requested):** the first fold shows a turning 3D card instead of the keyhole. It flips through the six real designs every ~4 s (it pauses on hover or focus, and only runs while the page is at the top). A caption gives "Personalise" (`/create?template=…`) and "See it live" (`/templates/interactive/…`), with arrows to step manually. On scroll the card lifts away and the keyhole rises behind it, then grows into the macro shot as before.

## 2–5 · Replaced by the design showcase (Hitchclub change, requested)

The reference's craftsmanship, product, detail and "Ready?" sections were removed, along with the photo storytelling section (6).
Instead, the pinned stage continues from the hero:

- The hero card grows and moves left.
- The stage takes on each design's own ground colour. On light grounds (Pyaar, Save the Date) the type switches to dark.
- A phone mockup slides in, auto-scrolling that design's real live website (`/templates/interactive/…`, same-origin iframe).
- An info column shows the counter, the name, what it is, a blurb, and two big chamfered buttons: **Personalise free** (primary, `/create?template=…`) and **See it live** (secondary).
- Scrolling steps through all six designs; the card flips for each one.

Typography: Oranienbaum (the supplied brand face) is the main typeface. DM Sans is kept only for small uppercase labels and buttons.

## 7 · Collection showcase ("Authenticity Guaranteed" + 3 numbered columns → **the six designs**)

- A green 16 px label, a 34 px serif statement (584 px, x = 35 vw) and a green button.
- Then full-width columns, each a third of the width with 1 px vertical rules: number, green label, a 24 px uppercase title, an underlined "Learn more" link, and an image.
- Hitchclub uses two rows of three numbered columns (1–6), each with the real rendered poster.
  - "Make the poster" opens `/create?template=…`.
  - "See it live" opens `/templates/interactive/…`.

## 8 · Closing and footer (**Your forever starts here. / Create your invitation**)

- Footer row: two link columns (16 px, 600), a small legal paragraph and a green button.
- Then an oversized wordmark filled with moving imagery on the light canvas.
- Then full-bleed imagery with the copyright bottom-left and a credit bottom-right.
- Hitchclub fills the closing headline itself with the photograph, and the button is "Create your invitation" (→ `/create`).

## Menu

- A white panel (87 vh) drops from the top. The header turns dark, and MENU becomes a green "CLOSE ×".
- Left: a 34 px serif statement and a green button. Two link columns and a bottom row.

## Known gaps against the reference (stated, not hidden)

- **Product rendering.** The reference's 3D product is a WebGL-rendered video that is scrubbed as you scroll. Here the macro sequences are photographic stills, zoomed and moved with GSAP. The turning invitation is a CSS-3D object, not a lit WebGL model, so its lighting doesn't change as it turns.
- **The leather straps.** These are replaced by a silk-and-zari ribbon cut-out that moves in 2D. It doesn't wrap in depth the way the reference's straps do.
- **Typefaces.** "Area" and "IconeLT" are commercial fonts and are not used. DM Sans and Oranienbaum are the closest licensed faces in the project. DM Sans is slightly narrower, so headline sizes were re-fitted visually.
- **Imagery.** The photographs (invitation macros, velvet, ribbon, wedding scenes) were generated with the project's OpenAI key from the existing Embroidered Couture artwork. They are illustrative, and the footer says so. Masters are 1536 px wide, so expect slight softness on 4K screens. Commissioned photography would replace them one-to-one (same file names in `public/home/`).
- **Moodboards.** The burgundy moodboards mentioned in the brief were not attached, so grading follows the existing Couture palette.
