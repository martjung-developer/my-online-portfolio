import { hero } from "@/data/hero";

let activePhoto: string = hero.images[0].src;
const listeners = new Set<() => void>();

export function getActiveHeroPhoto() {
  return activePhoto;
}

export function subscribeToActiveHeroPhoto(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function setActiveHeroPhoto(src: string) {
  if (activePhoto === src) return;
  activePhoto = src;
  listeners.forEach(listener => listener());
}
