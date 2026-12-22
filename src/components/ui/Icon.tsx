export type IconName = "arrow" | "down" | "download" | "sun" | "moon" | "spark" | "layers" | "devices" | "pen" | "github" | "mail" | "linkedin" | "code" | "close" | "expand";

const paths: Record<IconName, React.ReactNode> = {
  arrow: <><path d="M6 18 18 6M8 6h10v10" /></>,
  down: <><path d="M12 4v16m-6-6 6 6 6-6" /></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" /></>,
  moon: <path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z" />,
  spark: <><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" /></>,
  devices: <><rect x="2" y="4" width="15" height="12" rx="2" /><path d="M6 20h7m-4-4v4" /><rect x="16" y="10" width="6" height="11" rx="1.5" /></>,
  pen: <><path d="m4 20 4-10L18 3l3 3-7 10-10 4Zm4-10 6 6m-10 4 7-7" /></>,
  github: <><path d="M9 19c-4 1-4-2-6-3m12 5v-4c0-1-.3-2-1-2 4-.5 6-2 6-6 0-1.4-.5-2.5-1.5-3.5.3-1 .3-2.3-.2-3.5-1.4 0-2.8.7-3.8 1.4a13 13 0 0 0-7 0C6.5 3.7 5.1 3 3.7 3c-.5 1.2-.5 2.5-.2 3.5C2.5 7.5 2 8.6 2 10c0 4 2 5.5 6 6-.7.6-1 1.5-1 3v2" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  linkedin: <><path d="M5 9v11M5 5v.2M10 20V9m0 4c0-5 9-5 9 0v7" /><circle cx="5" cy="5" r="1" /></>,
  code: <><path d="m8 7-6 5 6 5m8-10 6 5-6 5m-3-13-2 16" /></>,
  close: <path d="m5 5 14 14M19 5 5 19" />,
  expand: <><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" /></>,
};

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
