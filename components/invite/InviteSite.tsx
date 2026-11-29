"use client";

import { useEffect, useState, type ComponentType } from "react";
import type { InviteData, InviteThemeId } from "@/lib/invite/types";
import { GoldenEra } from "./themes/GoldenEra";
import { Pyaar } from "./themes/Pyaar";
import { Stri } from "./themes/Stri";

const THEMES: Record<InviteThemeId, ComponentType<{ inv: InviteData }>> = {
  "golden-era": GoldenEra,
  pyaar: Pyaar,
  stri: Stri,
};

const BG: Record<InviteThemeId, string> = { "golden-era": "#1254D8", pyaar: "#E6AE47", stri: "#A8251E" };

/**
 * Renders one interactive invitation. Every theme consumes the same InviteData.
 * The site mounts in the browser only: the server paints the theme colour at once,
 * so there's no flash of the final layout before the entrance animation hides it.
 */
export function InviteSite({ inv }: { inv: InviteData }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const Theme = THEMES[inv.theme] ?? GoldenEra;
  if (!mounted) return <div className="h-[100dvh]" style={{ background: BG[inv.theme] ?? BG["golden-era"] }} />;
  return <Theme inv={inv} />;
}
