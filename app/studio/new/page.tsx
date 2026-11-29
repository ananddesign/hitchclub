"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { DIRECTIONS } from "@/lib/directions";
import { createProject } from "@/lib/project";
import { repo } from "@/lib/store";
import type { DirectionId } from "@/lib/types";

function NewProject() {
  const router = useRouter();
  const params = useSearchParams();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const d = params.get("direction");
    const direction = DIRECTIONS.some((x) => x.id === d) ? (d as DirectionId) : null;
    const p = createProject(direction);
    repo.save(p).then(() => router.replace(`/studio/${p.id}`));
  }, [params, router]);
  return <div className="grid min-h-screen place-items-center font-serif text-2xl italic text-mute">Setting up your studio…</div>;
}

export default function Page() {
  return (
    <Suspense>
      <NewProject />
    </Suspense>
  );
}
