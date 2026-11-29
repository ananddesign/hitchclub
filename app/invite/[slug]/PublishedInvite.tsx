"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { InviteSite } from "@/components/invite/InviteSite";
import { decodeInvite, getInvite, normalizeInvite, sampleInvite } from "@/lib/invite/data";
import type { InviteData } from "@/lib/invite/types";

/**
 * A shared invitation. The link carries all the text (names, events, RSVP settings).
 * Photos can't travel in a link, so the couple's own portrait appears only on the
 * device that published it — until a backend stores it.
 */
export function PublishedInvite({ slug }: { slug: string }) {
  const [inv, setInv] = useState<InviteData | null | "missing">(null);

  useEffect(() => {
    (async () => {
      const q = new URLSearchParams(window.location.search);
      const fromLink = q.get("d") ? decodeInvite(q.get("d")!) : null;
      const local = await getInvite(`pub:${slug}`).catch(() => null);
      if (fromLink) {
        // on the publishing device, put back the photos a link can't carry
        const same = local && local.slug === slug;
        const portrait = same && !fromLink.samplePortrait ? local.portrait : fromLink.portrait;
        const story = same && local.story ? local.story : fromLink.story;
        return setInv({ ...fromLink, slug, portrait, story });
      }
      if (local) return setInv(normalizeInvite(local));
      if (slug === "meera-and-kabir") {
        const t = q.get("t");
        return setInv(sampleInvite(t === "pyaar" || t === "stri" ? t : "golden-era"));
      }
      setInv("missing");
    })();
  }, [slug]);

  if (inv === null) return <div className="min-h-[100dvh] bg-ink" />;
  if (inv === "missing")
    return (
      <main className="grid min-h-[100dvh] place-items-center bg-paper px-6 text-center">
        <div>
          <p className="font-serif text-4xl">This invitation link is incomplete.</p>
          <p className="mt-3 text-ink-2">Ask the couple to send the full link again — it should end with a long code after “?d=”.</p>
          <Link href="/" className="btn-primary mt-6">
            Shaadi Posters
          </Link>
        </div>
      </main>
    );
  return <InviteSite inv={inv} />;
}
