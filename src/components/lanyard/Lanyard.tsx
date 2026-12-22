"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { lanyard } from "@/data/lanyard";

export type LanyardControls = {
  flip: () => void;
  nudge: (x: number, y: number) => void;
};

const LanyardScene = dynamic(() => import("./LanyardScene"), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function supportsScene() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || device.connection?.saveData ||
      (device.deviceMemory !== undefined && device.deviceMemory <= 4) ||
      (device.hardwareConcurrency > 0 && device.hardwareConcurrency <= 4)) return false;
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function Lanyard() {
  const stage = useRef<HTMLDivElement>(null);
  const controls = useRef<LanyardControls | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [back, setBack] = useState(false);
  const handleReady = useCallback(() => setReady(true), []);
  const handleFailure = useCallback(() => { setFailed(true); setReady(false); }, []);
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => { setEnabled(supportsScene()); };
    const syncVisibility = () => setTabVisible(!document.hidden);
    syncPreference();
    syncVisibility();
    const nearby = new IntersectionObserver(entries => setNear(entries[0].isIntersecting), { rootMargin: "250px" });
    const inView = new IntersectionObserver(entries => setVisible(entries[0].isIntersecting));
    nearby.observe(element);
    inView.observe(element);
    preference.addEventListener("change", syncPreference);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      nearby.disconnect();
      inView.disconnect();
      preference.removeEventListener("change", syncPreference);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);
  const interactive = enabled && near && !failed;
  const flip = () => {
    if (interactive && ready) controls.current?.flip();
    else setBack(value => !value);
  };
  return <div ref={stage} className="lanyard-stage" role="button" aria-label={`${lanyard.name} ${lanyard.role}. ${lanyard.label}`} tabIndex={0}
    onKeyDown={event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        flip();
      } else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        controls.current?.nudge(event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0,
          event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0);
      }
    }}>
    {(!interactive || !ready) && <div className="lanyard-static" onClick={flip}>
      <div className="lanyard-static-strap" />
      <div className="lanyard-static-hardware"><i /><b /></div>
      <div className="lanyard-static-holder">
        <div className="lanyard-static-slots"><i /><i /><i /></div>
        <div className={`lanyard-static-face${back ? " is-back" : ""}`}>
          {back ? <>
            <Image className="lanyard-static-logo" src={lanyard.logo} alt="" width={110} height={87} />
            <strong>{lanyard.name}</strong>
          </> : <>
            <Image className="lanyard-static-photo" src={lanyard.portrait} alt="" fill sizes="(max-width: 600px) 180px, 260px" />
            <div className="lanyard-static-caption"><strong>{lanyard.name}</strong>{" "}<span>{lanyard.role}</span></div>
          </>}
        </div>
      </div>
    </div>}
    {interactive && <SceneBoundary onFailure={handleFailure}>
      <div className="lanyard-canvas" style={{ visibility: ready ? "visible" : "hidden" }}>
        <LanyardScene controls={controls} active={visible && tabVisible} onReady={handleReady} onFailure={handleFailure} />
      </div>
    </SceneBoundary>}
  </div>;
}
