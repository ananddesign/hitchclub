"use client";

import { useEffect, useState } from "react";
import { InviteSite } from "@/components/invite/InviteSite";
import { getInvite, normalizeInvite, sampleInvite } from "@/lib/invite/data";
import type { InviteData, InviteThemeId } from "@/lib/invite/types";

/**
 * Live demo with the sample wedding. Inside the builder's preview frame (?draft=1)
 * it shows the couple's own draft instead, updating as they type.
 */
export function DemoInvite({ theme }: { theme: InviteThemeId }) {
  const [inv, setInv] = useState<InviteData>(() => sampleInvite(theme));
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("draft")) return;
    const load = () => getInvite("draft").then((d) => d && setInv(normalizeInvite({ ...d, theme })));
    load();
    const ch = new BroadcastChannel("shaadi-invite-draft");
    ch.onmessage = load;
    return () => ch.close();
  }, [theme]);
  return <InviteSite key={`${inv.theme}-${inv.a}-${inv.b}-${inv.portrait?.length ?? 0}-${inv.story.moments.length}-${inv.story.gallery.length}`} inv={inv} />;
}
