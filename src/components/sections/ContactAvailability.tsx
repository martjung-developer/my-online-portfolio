"use client";

import { useEffect, useState } from "react";

function formatBacolodTime(): string {
  return new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
}

export function ContactAvailability() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setTime(formatBacolodTime());
    const initial = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 30000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, []);

  return (
    <div className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_75%,transparent)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--muted)] backdrop-blur-[2px]">
      <span
        aria-hidden="true"
        className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)] motion-safe:animate-pulse"
      />
      <span className="text-[var(--text)]">Open to opportunities</span>
      <span aria-hidden="true" className="opacity-40">
        ·
      </span>
      <span className="inline-flex items-center gap-1.5 tabular-nums">
  <span>Bacolod</span>
  {time ? (
    <time className="text-[var(--text)]">{time} PHT</time>
  ) : (
    <span className="text-[var(--text)]">UTC+8</span>
  )}
</span>
    </div>
  );
}
