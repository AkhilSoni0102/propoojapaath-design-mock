// Line icons in the mock's style: 24px box, 1.7 stroke, round caps and joins, currentColor.
// The first twelve are the mock's own PATHS (pandit-app/web/PanditApp.tsx); the rest are drawn to match.
import type { ReactNode } from "react";

const PATHS = {
  home: <><path d="M4 11.5 12 4l8 7.5" /><path d="M6.5 10v9.5h11V10" /><path d="M10 19.5v-5h4v5" /></>,
  calendar: <><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>,
  user: <><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" /></>,
  bell: <><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4l1.6-2Z" /><path d="M10 21a2.2 2.2 0 0 0 4 0" /><path d="M12 3v2" /></>,
  chat: <path d="M5 5.5h14A1.5 1.5 0 0 1 20.5 7v8.5A1.5 1.5 0 0 1 19 17h-7l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5Z" />,
  phone: <path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5C11 18.6 5.4 13 5 5.6A1.5 1.5 0 0 1 6.5 4Z" />,
  mail: <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  camera: <><path d="M4.5 8h3L9 5.5h6L16.5 8h3A1.5 1.5 0 0 1 21 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-8A1.5 1.5 0 0 1 4.5 8Z" /><circle cx="12" cy="13.2" r="3.3" /></>,
  pin: <><path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.5 2.5 14.5 0 17M12 3.5c-2.5 2.5-2.5 14.5 0 17" /></>,
  shield: <path d="M12 3.5 5 6v5.5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-2.5Z" />,
  out: <path d="M10 4.5H6A1.5 1.5 0 0 0 4.5 6v12A1.5 1.5 0 0 0 6 19.5h4M14.5 8l4 4-4 4M18.5 12H9.5" />,
  // drawn to match
  back: <path d="M19 12H5.5M11 5.5 4.5 12l6.5 6.5" />,
  forward: <path d="M5 12h13.5M13 5.5l6.5 6.5-6.5 6.5" />,
  chevron: <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />,
  down: <path d="m5.5 9.5 6.5 6.5 6.5-6.5" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2.2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /><path d="M12 14.5v2.5" /></>,
  mic: <><rect x="9" y="3.5" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6" /></>,
  speaker: <><path d="M4.5 9.5h3.5L13 5.5v13l-5-4H4.5Z" /><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11" /></>,
  play: <path d="M8 5.5v13l10.5-6.5Z" />,
  pause: <path d="M8.5 5.5v13M15.5 5.5v13" />,
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="2" />,
  record: <circle cx="12" cy="12" r="6" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  edit: <><path d="M4.5 19.5h4L19 9l-4-4L4.5 15.5Z" /><path d="m13.5 6.5 4 4" /></>,
  trash: <><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" /></>,
  upload: <><path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9" /><path d="M4.5 15.5v3a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-3" /></>,
  share: <><circle cx="17.5" cy="6" r="2.5" /><circle cx="6.5" cy="12" r="2.5" /><circle cx="17.5" cy="18" r="2.5" /><path d="m8.7 10.8 6.6-3.6M8.7 13.2l6.6 3.6" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  idcard: <><rect x="3" y="5.5" width="18" height="13" rx="2" /><circle cx="8.5" cy="11" r="2.2" /><path d="M5.5 16c.5-1.6 1.6-2.4 3-2.4s2.5.8 3 2.4M14 9.5h4.5M14 12.5h4.5" /></>,
  rupee: <><path d="M7 5h10M7 9h10M7 5h3.5a4 4 0 0 1 0 8H7l7.5 6.5" /></>,
  bank: <><path d="M3.5 9.5 12 4.5l8.5 5" /><path d="M5.5 10v7M10 10v7M14 10v7M18.5 10v7M3.5 19.5h17" /></>,
  video: <><rect x="3" y="6.5" width="12.5" height="11" rx="2" /><path d="m15.5 10.5 5.5-3v9l-5.5-3" /></>,
  star: <path d="m12 4 2.4 5 5.4.7-4 3.7 1 5.4L12 16.2 7.2 18.8l1-5.4-4-3.7 5.4-.7Z" />,
  users: <><circle cx="9" cy="8.5" r="3.3" /><path d="M3 19.5c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2" /><path d="M15.5 5.5a3.2 3.2 0 0 1 0 6.2M17.5 14.6c1.8.6 3 2.2 3.5 4.9" /></>,
  list: <path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" />,
  chart: <><path d="M4.5 4.5v15h15" /><path d="M8.5 15v-4M12.5 15V8M16.5 15v-6" /></>,
  book: <><path d="M4.5 5.5A2 2 0 0 1 6.5 3.5h12v14h-12a2 2 0 0 0-2 2Z" /><path d="M4.5 19.5a2 2 0 0 0 2 2h12v-4" /></>,
  flame: <path d="M12 21c3.6 0 6-2.5 6-5.8 0-3.6-2.6-5.4-3.6-8.7-.4 1.9-1.4 3-2.4 3.6C12.3 7.6 11 5 8.8 3.5c.3 3.3-2.8 6-2.8 10.1C6 18.5 8.4 21 12 21Z" />,
  diya: <><path d="M3.5 13.5h17c-.8 3.5-4.3 6-8.5 6s-7.7-2.5-8.5-6Z" /><path d="M12 11c1.8 0 2.8-1.3 2.8-2.8 0-1.7-1.6-2.6-2.8-4.7-1.2 2.1-2.8 3-2.8 4.7 0 1.5 1 2.8 2.8 2.8Z" /></>,
  lotus: <><path d="M12 19.5c-3-2.2-4-5-4-8.5 1.7.6 3 1.8 4 3.5 1-1.7 2.3-2.9 4-3.5 0 3.5-1 6.3-4 8.5Z" /><path d="M12 14.5c-.8-2.6-.8-5.4 0-9 .8 3.6.8 6.4 0 9Z" /><path d="M8 11c-2-.8-3.6-.8-5-.3.8 4.3 4.3 7.8 9 8.8M16 11c2-.8 3.6-.8 5-.3-.8 4.3-4.3 7.8-9 8.8" /></>,
  sunrise: <><path d="M4 18.5h16M7 18.5a5 5 0 0 1 10 0M12 7.5V5M5.6 11.6 4 10M18.4 11.6 20 10" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></>,
  moon: <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />,
  wifioff: <><path d="M4 4l16 16" /><path d="M8.5 15.5a5 5 0 0 1 7 0M5.5 12.3a9.5 9.5 0 0 1 4-2.3M14.5 10a9.5 9.5 0 0 1 4 2.3M2.5 9a14 14 0 0 1 4.3-2.6M17.2 6.4A14 14 0 0 1 21.5 9" /><circle cx="12" cy="19" r=".6" /></>,
  refresh: <><path d="M19.5 11.5A7.5 7.5 0 0 0 6 7l-1.5 1.5" /><path d="M4.5 4.5v4h4" /><path d="M4.5 12.5A7.5 7.5 0 0 0 18 17l1.5-1.5" /><path d="M19.5 19.5v-4h-4" /></>,
  alert: <><path d="M12 4 21 19.5H3Z" /><path d="M12 10v4.5M12 17.2v.01" /></>,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.8v.01" /></>,
  help: <><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.6-2.4 2.1-2.4 3.6M12 17v.01" /></>,
  key: <><circle cx="8" cy="15" r="3.8" /><path d="m10.8 12.3 8.7-8.8M16.5 6.5l2.5 2.5M14.5 8.5l1.8 1.8" /></>,
  doc: <><path d="M6.5 3.5h7.5l4 4v13h-11.5Z" /><path d="M13.5 3.5v4.5h4.5M9 12.5h6M9 16h6" /></>,
  inbox: <><path d="M3.5 13.5 6 5.5h12l2.5 8v5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5Z" /><path d="M3.5 13.5h5l1 2h5l1-2h5" /></>,
  headset: <><path d="M4.5 15v-3a7.5 7.5 0 0 1 15 0v3" /><rect x="3.5" y="13.5" width="4" height="6" rx="1.5" /><rect x="16.5" y="13.5" width="4" height="6" rx="1.5" /><path d="M18.5 19.5c0 1.2-2 2-4.5 2" /></>,
  flag: <><path d="M5.5 21V4" /><path d="M5.5 4.5h11l-2 4 2 4h-11" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  pausecircle: <><circle cx="12" cy="12" r="8.5" /><path d="M10 9v6M14 9v6" /></>,
  scale: <><path d="M12 4v16M7 20h10M4.5 7.5h15M4.5 7.5 2 13a3 3 0 0 0 5 0Zm15 0L17 13a3 3 0 0 0 5 0Z" /></>,
  layers: <><path d="m12 4 8.5 4.5L12 13 3.5 8.5Z" /><path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5" /></>,
  gift: <><rect x="4" y="9" width="16" height="11" rx="1.5" /><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9Zm0 0c2-4 6-4 6-1.5S14 9 12 9Z" /></>,
  sliders: <path d="M5 6.5h8M17 6.5h2M5 12h2M11 12h8M5 17.5h10M19 17.5h0M15 4.5v4M9 10v4M17 15.5v4" />,
  map: <><path d="M3.5 6.5 9 4l6 2.5L20.5 4v13.5L15 20l-6-2.5L3.5 20Z" /><path d="M9 4v13.5M15 6.5V20" /></>,
  wave: <path d="M3 12h2l2-5 3 10 3-12 3 10 2-3h3" />,
  browser: <><rect x="3" y="4.5" width="18" height="15" rx="2" /><path d="M3 9h18M6.5 6.8h.01M9 6.8h.01" /></>,
  download: <><path d="M12 4.5v11M7.5 11 12 15.5 16.5 11" /><path d="M4.5 16v2.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V16" /></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;
export const ICON_NAMES = Object.keys(PATHS) as IconName[];

export function Icon({ name, size = 22, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PATHS[name]}
    </svg>
  );
}
