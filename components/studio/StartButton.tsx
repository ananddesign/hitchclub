"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createProject } from "@/lib/project";
import { repo } from "@/lib/store";
import type { DirectionId } from "@/lib/types";

/** Creates a new project (optionally with a direction preselected) and opens the studio. */
export function StartButton({ direction, className, children }: { direction?: DirectionId; className?: string; children: React.ReactNode }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      className={className}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const p = createProject(direction ?? null);
        await repo.save(p);
        router.push(`/studio/${p.id}`);
      }}
    >
      {busy ? "Opening studio…" : children}
    </button>
  );
}
