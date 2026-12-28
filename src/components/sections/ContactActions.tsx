"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/data/site";
import KeyReveal from "@/components/ui/KeyReveal";
import Magnet from "@/components/ui/Magnet";
import { ResourceLink } from "@/components/ui/ResourceLink";

function subscribeMedia(callback: () => void) {
  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarseQuery = window.matchMedia("(pointer: coarse)");
  reduceQuery.addEventListener("change", callback);
  coarseQuery.addEventListener("change", callback);
  return () => {
    reduceQuery.removeEventListener("change", callback);
    coarseQuery.removeEventListener("change", callback);
  };
}

function getMagnetDisabled(): boolean {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    window.matchMedia("(pointer: coarse)").matches
  );
}

export function ContactActions() {
  const magnetDisabled = useSyncExternalStore(
    subscribeMedia,
    getMagnetDisabled,
    () => true
  );

  const mailHref = site.email ? `mailto:${site.email}` : null;

  return (
    <div className="mt-6 flex flex-col gap-5">
      {site.email ? (
        <div className="w-full max-w-[460px]">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Direct email
          </p>
          <KeyReveal
            value={site.email}
            label="email address"
            mode="toggle"
            prefix={3}
            suffix={7}
            copyable={true}
            width="100%"
            radius={14}
            background="color-mix(in srgb, var(--surface) 82%, transparent)"
            color="var(--text)"
            accent="var(--accent-ink)"
          />
        </div>
      ) : null}

      <div className="contact-links !mt-0">
        <Magnet
          padding={44}
          magnetStrength={5}
          maxOffset={6}
          tilt={0}
          disabled={magnetDisabled}
        >
          <ResourceLink className="button secondary" href={mailHref} icon="mail">
            {site.ui.email}
          </ResourceLink>
        </Magnet>

        <Magnet
          padding={44}
          magnetStrength={5}
          maxOffset={6}
          tilt={0}
          disabled={magnetDisabled}
        >
          <ResourceLink className="button secondary" href={site.github} icon="github">
            {site.ui.github}
          </ResourceLink>
        </Magnet>

        <Magnet
          padding={44}
          magnetStrength={5}
          maxOffset={6}
          tilt={0}
          disabled={magnetDisabled}
        >
          <ResourceLink className="button secondary" href={site.linkedin} icon="linkedin">
            {site.ui.linkedin}
          </ResourceLink>
        </Magnet>
      </div>
    </div>
  );
}
