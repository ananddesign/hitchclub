import type { DirectionId, Palette, Treatment } from "./types";
import type { NativeVoice } from "./languages";

export interface FontPairing {
  name: string;
  title: string; // big display face
  titleWeight: number;
  names: string; // face used for couple names when not the title
  namesWeight: number;
  body: string; // small text, credits
  bodyWeight: number;
  italic?: boolean; // names set in italic
}

export interface ConceptBlueprint {
  title: string;
  description: string;
  /** Composition instructions sent to the image model. Art must leave room for typography. */
  composition: string;
}

/**
 * A fully written art-direction preset for the image model. When present it
 * replaces the generic `artStyle` sentence; shared rules (no text, references,
 * output format) are still appended by the prompt builder.
 */
export interface StylePreset {
  positioning: string;
  bestFor: string;
  /** Style body: palette, subjects, composition, texture, intent. */
  brief: string;
  /** Preset-specific things to avoid, on top of the shared negatives. */
  avoid: string;
  /** The preset is portrait-centric: subjects are part of the artwork. */
  subjects: boolean;
}

export interface Direction {
  id: DirectionId;
  name: string;
  short: string;
  description: string;
  era: string;
  palettes: Palette[];
  fonts: FontPairing[];
  nativeVoice: NativeVoice;
  calligraphicNative?: boolean;
  /** Style language for the image model. */
  artStyle: string;
  preset?: StylePreset;
  concepts: Record<Treatment, ConceptBlueprint>;
}

const p = (name: string, paper: string, ink: string, accent: string, pop: string, pop2: string): Palette => ({
  name,
  paper,
  ink,
  accent,
  pop,
  pop2,
});

export const DIRECTIONS: Direction[] = [
  {
    id: "bollywood",
    name: "Bollywood Reimagined",
    short: "Hand-painted cinema, 1960s–80s",
    description:
      "Theatrical portraits, painted skies, lettering with a drop shadow you could stand on. Your wedding billed like a Friday release.",
    era: "Single-screen cinema",
    palettes: [
      p("Matinee", "#E9B44C", "#2A1A12", "#B5221B", "#1F5FA8", "#F2E4C4"),
      p("Dusk Release", "#D9823B", "#22130D", "#8E1B1B", "#F3D27A", "#3B2A6B"),
      p("Technicolor", "#F1E3C2", "#1C1A17", "#D7262E", "#0E7C7B", "#F2B035"),
      p("Midnight Show", "#1B1A3A", "#F4E7CD", "#F2B035", "#E0473A", "#6E8BD1"),
    ],
    fonts: [
      { name: "Marquee", title: "Abril Fatface", titleWeight: 400, names: "Yellowtail", namesWeight: 400, body: "Old Standard TT", bodyWeight: 700 },
      { name: "Hoarding", title: "Playfair Display", titleWeight: 900, names: "Playfair Display", namesWeight: 900, body: "Old Standard TT", bodyWeight: 700, italic: true },
    ],
    nativeVoice: "display",
    calligraphicNative: true,
    artStyle:
      "hand-painted 1970s Indian cinema poster artwork, gouache and oil paint on board, warm painted sky, dramatic theatrical lighting, visible brush strokes, slightly faded offset litho print, film grain",
    concepts: {
      type: {
        title: "The Title Card",
        description: "Your names take the whole hoarding: extruded, shadowed lettering over a painted sunset, credits billed underneath.",
        composition: "a painted dusk sky with a large sun low on the horizon, empty upper two-thirds for a title, silhouetted rooftops at the bottom edge",
      },
      portrait: {
        title: "Leading Roles",
        description: "A duotoned portrait of the two of you framed in an arch, lit like a song sequence, with script names across the hem.",
        composition: "a romantic theatrical backdrop with painted clouds and soft spotlight halo at centre, framed for a couple portrait, open space top and bottom for text",
      },
      collage: {
        title: "Song Sequence",
        description: "Painted flowers, parrots and a cinema sunburst layered around you, the busy joy of a 70s song-and-dance poster.",
        composition: "a lush painted collage of oversized flowers, parrots and radiating sunburst rays surrounding an empty central area, rich saturated colour",
      },
    },
  },
  {
    id: "indie-gig",
    name: "Indie Gig Poster",
    short: "Riso, photocopy, a stapled lamppost",
    description:
      "Two-ink risograph, xeroxed halftones, marker scrawl and tape. Your wedding as the best show in town, one night only.",
    era: "Underground music",
    palettes: [
      p("Fluoro Pink / Blue", "#F4EFE6", "#1D2B8F", "#FF4F8B", "#1D2B8F", "#FFD23F"),
      p("Xerox", "#E9E6DF", "#111111", "#111111", "#E63B2E", "#9B9B9B"),
      p("Kesar Riso", "#F5EBD8", "#2B2B2B", "#FF6B1A", "#0F8A5F", "#2B2B2B"),
      p("Night Bus", "#121212", "#F1EDE4", "#C6FF3D", "#FF4F8B", "#F1EDE4"),
    ],
    fonts: [
      { name: "Stencil & Marker", title: "Archivo Black", titleWeight: 400, names: "Archivo Black", namesWeight: 400, body: "Space Mono", bodyWeight: 700 },
      { name: "Hand-scrawled", title: "Anton", titleWeight: 400, names: "Permanent Marker", namesWeight: 400, body: "Space Mono", bodyWeight: 700 },
    ],
    nativeVoice: "condensed",
    artStyle:
      "two-colour risograph print, photocopied halftone texture, misregistered ink layers, punk zine collage, grainy xerox noise, hand-cut paper shapes",
    concepts: {
      type: {
        title: "Headliners",
        description: "Two names stacked like a line-up, slammed edge to edge, misregistered pink over blue with a marker-drawn date.",
        composition: "abstract risograph texture field with bold geometric halftone shapes concentrated at the edges, large clear areas for type",
      },
      portrait: {
        title: "Xeroxed",
        description: "Your photo blown up into coarse halftone dots, torn at the edges and taped down, the line-up running down the side.",
        composition: "a high-contrast photocopied halftone image area in the centre, torn paper edges, tape strips, room on the left for vertical type",
      },
      collage: {
        title: "Lamppost",
        description: "Layers of torn flyers, stars, arrows and stickers, the poster you'd find under three others at a Bandra bus stop.",
        composition: "chaotic layered collage of torn posters, hand-drawn stars and arrows, stickers and tape, with a calm central space",
      },
    },
  },
  {
    id: "desi-archive",
    name: "Desi Archive",
    short: "Matchbox labels, folk prints, old paper",
    description:
      "Screen-printed folk flowers, regional lettering and sepia photographs on paper that's been in a trunk since 1968.",
    era: "Vintage Indian print",
    palettes: [
      p("Haldi Paper", "#E6B84A", "#2B1A10", "#A3231B", "#2F6DB0", "#F1E2C0"),
      p("Indigo Block", "#EFE3CA", "#1E2340", "#23356E", "#C2452D", "#D9A441"),
      p("Kumkum", "#F0E1C4", "#2A1611", "#B21E2B", "#1F7A5A", "#E7A33B"),
      p("Monsoon Green", "#DCD7B4", "#1E2A1E", "#2F5D3A", "#C9572E", "#F0D486"),
    ],
    fonts: [
      { name: "Letterpress", title: "Abril Fatface", titleWeight: 400, names: "Abril Fatface", namesWeight: 400, body: "Old Standard TT", bodyWeight: 700 },
      { name: "Signwriter", title: "Rozha One", titleWeight: 400, names: "Playfair Display", namesWeight: 900, body: "Old Standard TT", bodyWeight: 700, italic: true },
    ],
    nativeVoice: "display",
    calligraphicNative: true,
    artStyle:
      "vintage Indian screen print, folk flower motifs in two or three flat inks, aged yellowed paper, worn edges, sepia archival photograph aesthetic, 1960s matchbox label and calendar art",
    concepts: {
      type: {
        title: "Lettered by Hand",
        description: "A giant regional-script title painted like a shop sign, flowers stamped around it, names in letterpress below.",
        composition: "a flat screen-printed field of folk flowers in two inks around the borders, aged paper, large empty centre for hand lettering",
      },
      portrait: {
        title: "Studio Photograph",
        description: "A sepia cabinet portrait of you two on printed flower paper, like the framed photo in your grandparents' hall.",
        composition: "aged sepia photo-studio backdrop with painted flowers, soft vignette, centre left empty for a portrait, worn paper edges",
      },
      collage: {
        title: "Trunk Finds",
        description: "Stamps, a ticket stub, flower blocks and your names on a matchbox label, a scrapbook of things worth keeping.",
        composition: "flat lay of vintage Indian ephemera: postage stamps, matchbox labels, ticket stubs, printed flowers, on aged paper, central space left clear",
      },
    },
  },
  {
    id: "newspaper",
    name: "Wedding Newspaper",
    short: "Broadsheet, blackletter, breaking news",
    description:
      "A front page announcing the merger of the year. Columns, halftone photographs, a masthead and itinerary as dispatches.",
    era: "Editorial print",
    palettes: [
      p("Morning Edition", "#EEEAE0", "#141414", "#141414", "#B3261E", "#8C8576"),
      p("Pink Pages", "#F2D9CC", "#1A1210", "#1A1210", "#8E2A1F", "#9D7F70"),
      p("Evening Late City", "#E7E1CF", "#1A1C2A", "#1A1C2A", "#2E4C9A", "#8A8573"),
    ],
    fonts: [
      { name: "Broadsheet", title: "UnifrakturMaguntia", titleWeight: 400, names: "Playfair Display", namesWeight: 900, body: "Old Standard TT", bodyWeight: 400 },
      { name: "Tabloid", title: "Playfair Display", titleWeight: 900, names: "Anton", namesWeight: 400, body: "Old Standard TT", bodyWeight: 400 },
    ],
    nativeVoice: "serif",
    artStyle:
      "black and white newspaper halftone photograph, coarse print dots, newsprint paper texture, 1950s press photography",
    concepts: {
      type: {
        title: "Front Page",
        description: "Blackletter masthead, a screaming headline with your names, and the itinerary set as columns of news.",
        composition: "a small black and white press photograph in halftone, documentary style, celebration scene with flowers, no people's faces in focus",
      },
      portrait: {
        title: "Photo of the Day",
        description: "Your photograph in grainy halftone above the fold, caption, byline and a stamped EXTRA.",
        composition: "a grainy black and white press photo backdrop, flash photography, crowd and flower garlands softly blurred",
      },
      collage: {
        title: "Classifieds",
        description: "The page gets cut up: clippings, circled ads and a torn headline pasted together like a scrapbook.",
        composition: "cut-out newspaper clippings and halftone images collaged on newsprint, scissors marks, ink circles",
      },
    },
  },
  {
    id: "y2k",
    name: "Y2K Shaadi",
    short: "Flash photos, chrome, sticker sheets",
    description:
      "Digicam flash, chrome lettering, sparkle stickers and a pixel date. Indipop cassette-cover energy for the group chat.",
    era: "Indipop & digicam",
    palettes: [
      p("Bubblegum Chrome", "#FFD6EC", "#2A1240", "#FF2E93", "#4CC9F0", "#C9F04C"),
      p("MMS Blue", "#CFE8FF", "#0B1F4D", "#2A5BFF", "#FF5FD2", "#FFE14D"),
      p("Lime Flip Phone", "#E8FF8A", "#1A1A1A", "#7A2BFF", "#FF3E6C", "#20C2B5"),
      p("Disco Dhamaka", "#1A0B2E", "#FFF3FF", "#FF4FD8", "#55F2FF", "#FFE45E"),
    ],
    fonts: [
      { name: "Sticker Sheet", title: "Bungee", titleWeight: 400, names: "Righteous", namesWeight: 400, body: "VT323", bodyWeight: 400 },
      { name: "Chrome Logo", title: "Righteous", titleWeight: 400, names: "Bungee", namesWeight: 400, body: "VT323", bodyWeight: 400 },
    ],
    nativeVoice: "soft",
    artStyle:
      "early 2000s digicam flash photography aesthetic, glossy chrome, iridescent gradients, sparkles, stickers, lens flare, 2001 Indipop album cover",
    concepts: {
      type: {
        title: "Ringtone",
        description: "Bubbly chrome-gradient names, sparkle stickers and a pixel-LCD date, like an Indipop cassette inlay.",
        composition: "glossy iridescent gradient background with soft lens flares and sparkles, large clear centre for logo-style lettering",
      },
      portrait: {
        title: "Digicam Flash",
        description: "Your photo with harsh flash, a date stamp in the corner and stickers slapped all over the frame.",
        composition: "point-and-shoot flash photograph backdrop at a party, glossy, heart and star stickers around the edges",
      },
      collage: {
        title: "Sticker Sheet",
        description: "Hearts, stars, butterflies and your names as stickers on a holographic sheet, maximum dhamaka.",
        composition: "holographic sticker sheet with hearts, stars, butterflies, flowers and smiley shapes, glossy and playful, centre space clear",
      },
    },
  },
  {
    id: "art-school",
    name: "Art School Wedding",
    short: "Editorial cover, flat colour, cut-outs",
    description:
      "Flat colour fields, ultra-condensed type, a black-and-white cut-out against one perfect flower. A magazine cover you'd frame.",
    era: "Contemporary editorial",
    palettes: [
      p("Cobalt", "#1D4ED8", "#FFFFFF", "#FFFFFF", "#F7A8C6", "#9CC3FF"),
      p("Sindoor", "#B3211E", "#F6EEE2", "#E7B54A", "#F6EEE2", "#2B1B17"),
      p("Pista", "#C9D8A5", "#16231A", "#16231A", "#E2552F", "#F4EAD6"),
      p("Ink & Bone", "#EFEAE0", "#111111", "#111111", "#E8432E", "#C9C2B5"),
    ],
    fonts: [
      { name: "Condensed Cover", title: "Big Shoulders Display", titleWeight: 900, names: "Instrument Serif", namesWeight: 400, body: "Space Grotesk", bodyWeight: 700, italic: true },
      { name: "Gallery Label", title: "Anton", titleWeight: 400, names: "Instrument Serif", namesWeight: 400, body: "Space Grotesk", bodyWeight: 700 },
    ],
    nativeVoice: "condensed",
    artStyle:
      "contemporary editorial collage, flat saturated colour field, black and white archival photograph cut-outs, a single photographic flower, clean negative space, magazine cover art direction",
    concepts: {
      type: {
        title: "Cover Story",
        description: "Ultra-condensed names fill the top edge to edge; a single cut-out bloom breaks the letterforms. Swiss restraint, Indian heart.",
        composition: "a single large photographic flower (lotus or rose) isolated on a flat saturated colour background, positioned bottom left, rest empty",
      },
      portrait: {
        title: "The Face of the Season",
        description: "Black-and-white cut-out portrait overlapping a giant title, kicker in serif, vertical label down the side.",
        composition: "flat saturated colour background with a soft studio light falloff, centre bottom reserved for a portrait cut-out, empty top for type",
      },
      collage: {
        title: "Mood Board",
        description: "Asymmetric grid of cropped photos, a flower burst and marginalia, the couple as an exhibition catalogue.",
        composition: "editorial collage of photographic flowers in a dense cluster arching across the middle, flat colour background, generous negative space",
      },
    },
  },
  // ---- OpenAI art-direction presets (V1). Concept slots carry the preset's variation labels. ----
  {
    id: "goddess",
    name: "Goddess Energy",
    short: "Maximalist fashion editorial, divine & floral",
    description:
      "Vermilion, turmeric and antique gold. Portraits lit like a couture editorial, framed by roses, marigolds and lotuses — a collectible print, not a card.",
    era: "Indian fashion editorial",
    palettes: [
      p("Vermilion", "#A61E17", "#F7E8CC", "#F2B632", "#C9A04A", "#5F7A45"),
      p("Burnt Crimson", "#5E1414", "#F4E3C3", "#E8A33A", "#B8873E", "#6E8A50"),
      p("Turmeric", "#E7A92F", "#3A120E", "#9E1B16", "#7A5A1E", "#4E6B3A"),
    ],
    fonts: [
      { name: "Couture", title: "Playfair Display", titleWeight: 900, names: "Playfair Display", namesWeight: 900, body: "Old Standard TT", bodyWeight: 700, italic: true },
      { name: "Collector's Print", title: "Abril Fatface", titleWeight: 400, names: "Instrument Serif", namesWeight: 400, body: "Space Grotesk", bodyWeight: 700, italic: true },
    ],
    nativeVoice: "serif",
    artStyle: "maximalist Indian fashion editorial with layered botanical collage, warm film grain and tactile paper",
    preset: {
      positioning: "Maximalist Indian fashion editorial; divine, feminine, dramatic.",
      bestFor: "Haldi, mehendi, wedding announcements, portraits",
      brief:
        "Create a contemporary Indian wedding art poster inspired by luxury Indian fashion editorials, feminine mythology, vintage print design, and maximalist floral compositions. Use deep vermilion red, burnt crimson, turmeric yellow, antique gold, and muted botanical greens. Feature the subject(s) in traditional Indian clothing, with authentic jewellery and rich textile details. Build a dramatic, layered composition with oversized flowers, roses, marigolds, lotuses, and botanical elements framing the subject(s). Combine sophisticated editorial art direction with warm, tactile photographic textures, subtle film grain, vintage ink imperfections, and the feel of a collectible art print. Use confident expressions, dramatic but believable portrait lighting, and strong visual hierarchy. Keep the primary subject(s) in the central and lower portions of the frame, leaving intentional negative space near the top for a headline to be added later. The result should feel like a contemporary Indian cultural movement expressed through a collectible wedding poster, not a conventional wedding invitation.",
      avoid:
        "Preserve realistic facial anatomy, natural hands, authentic Indian attire, and believable jewellery. Avoid generic bridal photography, excessive skin smoothing, glossy CGI, and stereotypical wedding decorations.",
      subjects: true,
    },
    concepts: {
      type: {
        title: "Divine",
        description: "Iconic and symmetrical: subjects centred like a temple-calendar icon, a halo of lotuses, the whole upper third left for your names.",
        composition: "symmetrical, frontal, icon-like portrait centred low in the frame with a halo of lotuses and marigolds behind; serene, regal, still; generous calm space across the top third",
      },
      portrait: {
        title: "Romantic",
        description: "Close and warm: two faces, golden-hour light, roses spilling in from the edges and soft textile folds.",
        composition: "intimate close portrait, subjects leaning together, warm golden side light, roses and soft draped textiles spilling in from the lower corners; tender, glowing; open space above",
      },
      collage: {
        title: "Rebellious",
        description: "Off-centre and cropped, torn textile layers and oversized blooms — the editorial with attitude.",
        composition: "asymmetric, off-centre crop of the subject(s) with defiant direct gaze, torn layers of printed textile and oversized flowers collaged at angles, bolder contrast; negative space top-left for the headline",
      },
    },
  },
  {
    id: "retro-bollywood",
    name: "Retro Bollywood",
    short: "Lost-classic film art, 1950s–70s",
    description:
      "Aged mustard paper, maroon and teal inks, a hand-painted couple mid-drama and folk flowers everywhere — found in a cinema archive, reissued for your wedding.",
    era: "Vintage cinema lithograph",
    palettes: [
      p("Archive Mustard", "#D9A93F", "#3B1414", "#7A1C1C", "#2E6E73", "#EFDDB2"),
      p("Faded Reel", "#E8D3A6", "#2A1A14", "#A8322A", "#2F6B70", "#C99A3E"),
      p("Teal Matinee", "#2E5F63", "#F2E2BC", "#E2A93B", "#A12B24", "#EAD6A8"),
    ],
    fonts: [
      { name: "Hand-lettered", title: "Abril Fatface", titleWeight: 400, names: "Yellowtail", namesWeight: 400, body: "Old Standard TT", bodyWeight: 700 },
      { name: "Lobby Card", title: "Rozha One", titleWeight: 400, names: "Abril Fatface", namesWeight: 400, body: "Old Standard TT", bodyWeight: 700 },
    ],
    nativeVoice: "display",
    calligraphicNative: true,
    artStyle: "vintage Hindi film poster lithograph, hand-painted portraits, folk florals, distressed archival paper",
    preset: {
      positioning: "Nostalgic, romantic, playful, theatrical.",
      bestFor: "Save-the-dates, engagement posters, couple announcements",
      brief:
        "Create a collectible Indian wedding poster inspired by vintage Bollywood film posters, 1950s–1970s Indian cinema artwork, old lithographic prints, and illustrated romantic storytelling. Use a warm mustard-yellow or aged-paper background with deep maroon, faded red, teal blue, and muted floral accents. Feature the couple as the stars of a forgotten classic Hindi film, with expressive, theatrical body language, charming facial expressions, and playful romantic drama. Combine vintage hand-painted portrait aesthetics with archival black-and-white or sepia photographic details. Add dense folk-inspired floral illustrations, decorative leaves, and hand-printed ornamental elements around the composition. Introduce slightly imperfect lithographic registration, distressed paper, faded ink, subtle scratches, and authentic archival wear. The artwork should feel discovered in an old Indian cinema archive, then reimagined for a contemporary Gen Z wedding. Keep the couple visually prominent and reserve clear space near the top for a title, with smaller uncluttered areas for details to be added later.",
      avoid:
        "No Devanagari characters, fake film credits or invitation mockups. Avoid contemporary Western wedding aesthetics, glossy advertising, and generic AI decorations.",
      subjects: true,
    },
    concepts: {
      type: {
        title: "Lost Cinema",
        description: "A title card from a film nobody remembers: big empty marquee space, a small painted couple, archival scratches and folk borders.",
        composition: "the couple painted small-to-medium in the lower half against a vast faded painted sky, archival scratches and dust, folk-flower border along the bottom edge; very large clear title area across the top half",
      },
      portrait: {
        title: "Classic Romance",
        description: "The two of you as the leads: a hand-painted embrace, sepia close-up inset, flowers framing the frame.",
        composition: "hand-painted romantic two-shot of the couple, heads tilted together, one large sepia close-up face inset behind them, dense folk flowers and leaves framing the sides; clear space near the top",
      },
      collage: {
        title: "Comedy of Errors",
        description: "Playful chaos: three little vignettes, double-takes and raised eyebrows, scattered between folk flowers.",
        composition: "playful multi-vignette layout: the couple appears in two or three small painted comic scenes (a double-take, a chase, a shy glance) separated by folk flowers and ornamental leaves; lighter mood; clear band at the top for the title",
      },
    },
  },
  {
    id: "cult-icon",
    name: "Cult Icon",
    short: "Cobalt field, monochrome portrait, one accent",
    description:
      "Saturated cobalt, a black-and-white portrait that crashes into the title, halftone grit and a single pink or red surprise. A limited screen print from an indie studio.",
    era: "Independent graphic design",
    palettes: [
      p("Cobalt", "#1E46D6", "#FFFFFF", "#FFFFFF", "#F4A9C4", "#E2362B"),
      p("Cobalt / Red", "#1A3BB8", "#FFFFFF", "#FFFFFF", "#E2362B", "#F4A9C4"),
      p("Inverse", "#F1EEE7", "#111111", "#1E46D6", "#E2362B", "#111111"),
    ],
    fonts: [
      { name: "Screen Print", title: "Big Shoulders Display", titleWeight: 900, names: "Instrument Serif", namesWeight: 400, body: "Space Grotesk", bodyWeight: 700, italic: true },
      { name: "Gig Bill", title: "Anton", titleWeight: 400, names: "Space Grotesk", namesWeight: 700, body: "Space Mono", bodyWeight: 700 },
    ],
    nativeVoice: "condensed",
    artStyle: "cobalt colour field with black-and-white portrait photography, halftone and screen-print grain",
    preset: {
      positioning: "Bold, graphic, minimal, rebellious; independent design-studio energy.",
      bestFor: "Contemporary weddings, engagements, Gen Z couples",
      brief:
        "Create a bold, collectible Indian wedding poster combining contemporary graphic design, vintage Indian editorial photography, independent music-poster aesthetics, and art-school print culture. Use a striking, saturated cobalt-blue background with black-and-white portrait photography. Feature the subject(s) in confident, expressive poses, styled in Indian clothing with authentic details. Create strong contrast between the colourful background and monochromatic portraits. Let the portrait partially overlap the area reserved for the headline, creating an intentional editorial collision between image and graphic structure. Incorporate restrained halftone texture, analog photographic grain, subtle print imperfections, and tactile paper character. Use one unexpected accent, such as pale pink flowers, a small red graphic element, or a contrasting geometric shape. Maintain clear visual hierarchy, asymmetrical balance, and confident negative space. The result should feel like a limited-edition screen-printed poster from an independent Indian graphic design studio. Prioritize composition and graphic impact over decorative detail.",
      avoid:
        "Avoid generic wedding photography, excessive ornaments, synthetic-looking gradients, 3D lettering, and glossy advertising aesthetics. Keep the main portrait prominent.",
      subjects: true,
    },
    concepts: {
      type: {
        title: "Monochrome",
        description: "Pure cobalt, pure black-and-white, nothing else. Maximum negative space; the portrait barely enters the frame.",
        composition: "strictly cobalt and black-and-white only (no accent colour), portrait cropped tight and entering from the bottom edge, rising into the headline zone; vast flat cobalt negative space above",
      },
      portrait: {
        title: "Pop Culture",
        description: "An oversized portrait with one pale-pink bloom and a bold circle — magazine-cover swagger.",
        composition: "oversized monochrome portrait offset to one side, a single pale pink flower and one bold geometric circle as the accent, portrait overlapping the top headline zone",
      },
      collage: {
        title: "Underground",
        description: "Xeroxed halftone, torn strips and a red shape — the gig-poster cut, grittier and louder.",
        composition: "gritty high-contrast halftone portrait collaged from torn paper strips, one small red geometric shape, rougher screen-print imperfections, asymmetric gig-poster structure with a clear block for type",
      },
    },
  },
];

export const getDirection =(id: DirectionId | null | undefined): Direction =>
  DIRECTIONS.find((d) => d.id === id) ?? DIRECTIONS[0];

export const TREATMENTS: Treatment[] = ["type", "portrait", "collage"];
