"use client";

import { useEffect, useState, type ComponentType } from "react";
import type { InviteData, InviteThemeId } from "@/lib/invite/types";
import { CollectionInvite } from "./themes/CollectionInvite";
import { GoldenEra } from "./themes/GoldenEra";
import { Pyaar } from "./themes/Pyaar";
import { Stri } from "./themes/Stri";

const THEMES: Record<InviteThemeId, ComponentType<{ inv: InviteData }>> = {
  "golden-era": GoldenEra,
  pyaar: Pyaar,
  stri: Stri,
  "celestial-garden": CollectionInvite,
  "save-the-date": CollectionInvite,
  "embroidered-couture": CollectionInvite,
};

const BG: Record<InviteThemeId, string> = { "golden-era": "#1254D8", pyaar: "#E6AE47", stri: "#A8251E", "celestial-garden": "#53613a", "save-the-date": "#efe6d5", "embroidered-couture": "#541525" };

/**
 * Renders one interactive invitation. Every theme consumes the same InviteData.
 * The site mounts in the browser only: the server paints the theme colour at once,
 * so there's no flash of the final layout before the entrance animation hides it.
 */
export function InviteSite({ inv }: { inv: InviteData }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const Theme = THEMES[inv.theme] ?? GoldenEra;
  if (!mounted && !["celestial-garden", "save-the-date", "embroidered-couture"].includes(inv.theme)) return <div className="h-[100dvh]" style={{ background: BG[inv.theme] ?? BG["golden-era"] }} />;
  return <Theme inv={inv} />;
}
