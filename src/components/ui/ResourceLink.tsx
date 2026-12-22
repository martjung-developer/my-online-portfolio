"use client";

import { useRef } from "react";
import { site } from "@/data/site";
import { Icon, type IconName } from "./Icon";

export function ResourceLink({ href, children, icon = "arrow", className = "" }: {
  href: string | null; children: React.ReactNode; icon?: IconName; className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  if (href) return <a className={className} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}<Icon name={icon} /></a>;
  return <>
    <button className={className} onClick={() => dialog.current?.showModal()}>{children}<Icon name={icon} /></button>
    <dialog ref={dialog} className="small-dialog" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <p className="eyebrow">{site.ui.todo}</p>
      <h2>{children}</h2><p>{site.ui.unavailable}</p>
      <button className="button secondary" onClick={() => dialog.current?.close()}>{site.ui.close}</button>
    </dialog>
  </>;
}
