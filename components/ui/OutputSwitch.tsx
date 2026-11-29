"use client";

import type { Output } from "@/lib/handoff";
import { cx } from "@/lib/util";

/** "What do you want to make?" — the same design as a printable poster or a live website. */
export function OutputSwitch({ value, onChange, websiteDisabled, busy }: { value: Output; onChange: (o: Output) => void; websiteDisabled?: string; busy?: boolean }) {
  const opts: { id: Output; label: string; sub: string }[] = [
    { id: "poster", label: "Poster", sub: "Download a print-ready PNG" },
    { id: "website", label: "Live website", sub: "Story, ceremonies & RSVP" },
  ];
  return (
    <div>
      <p className="label">What do you want to make?</p>
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-card p-1" role="radiogroup" aria-label="Output">
        {opts.map((o) => {
          const on = value === o.id;
          const disabled = o.id === "website" && !!websiteDisabled;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={disabled || busy}
              onClick={() => !on && onChange(o.id)}
              title={disabled ? websiteDisabled : undefined}
              className={cx("rounded-lg px-3 py-2.5 text-left transition disabled:cursor-not-allowed", on ? "bg-ink text-paper" : "hover:bg-paper-2", disabled && "opacity-45")}
            >
              <span className="flex items-center gap-2 text-[15px] font-medium">
                {o.id === "poster" ? (
                  <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
                    <rect x="3" y="1.5" width="10" height="13" rx="1" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M5 5h6M5 7.5h4" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
                    <rect x="4" y="1" width="8" height="14" rx="1.8" fill="none" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M7 12.5h2" stroke="currentColor" strokeWidth="1.4" />
                  </svg>
                )}
                {busy && !on ? "Switching…" : o.label}
              </span>
              <span className={cx("mt-0.5 block text-[11px]", on ? "text-paper/70" : "text-mute")}>{disabled ? websiteDisabled : o.sub}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
