import type { ReactNode } from "react";

export const ICON_NAMES = [
  "bolt",
  "path",
  "bench",
  "lesson",
  "flag",
  "hint",
  "check",
  "x",
  "lock",
  "play",
  "reset",
  "arrow-right",
  "arrow-up",
  "star",
  "flame",
  "meter",
  "wire",
  "expand",
  "target",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

const PATHS: Record<IconName, ReactNode> = {
  bolt: <path d="M13 2.5 6.5 13h5L10 21.5 17.5 10h-5L13 2.5Z" />,
  path: (
    <>
      <path d="M5 16.5 10 8l5 5 4.5-7" />
      <circle cx="5" cy="16.5" r="1.4" />
      <circle cx="10" cy="8" r="1.4" />
      <circle cx="15" cy="13" r="1.4" />
      <circle cx="19.5" cy="6" r="1.4" />
    </>
  ),
  bench: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="M3.5 10h17M3.5 14h17M9 5.5v13M14.5 5.5v13" />
    </>
  ),
  lesson: (
    <>
      <path d="M7 4.5h8.5A2.5 2.5 0 0 1 18 7v12.5H7a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2Z" />
      <path d="M7 4.5v13" />
    </>
  ),
  flag: (
    <>
      <path d="M6 21V4" />
      <path d="M6 4.5h10l-2.2 3.4L16 11.5H6" />
    </>
  ),
  hint: (
    <>
      <path d="M9 16.5h6" />
      <path d="M9.5 19h5" />
      <path d="M12 3.5a5.5 5.5 0 0 0-3 10.1V15h6v-1.4A5.5 5.5 0 0 0 12 3.5Z" />
    </>
  ),
  check: <path d="M5 12.5 9.2 17 19 7" />,
  x: <path d="M7 7l10 10M17 7 7 17" />,
  lock: (
    <>
      <rect x="5.5" y="10.5" width="13" height="9" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>
  ),
  play: <path d="M8 5.5v13l11-6.5-11-6.5Z" />,
  reset: (
    <>
      <path d="M19 12a7 7 0 1 1-2.1-5" />
      <path d="M19 4.5V9h-4.5" />
    </>
  ),
  "arrow-right": (
    <>
      <path d="M4.5 12h14" />
      <path d="M13 6.5 18.5 12 13 17.5" />
    </>
  ),
  "arrow-up": (
    <>
      <path d="M12 19.5V5" />
      <path d="M6.5 10.5 12 5l5.5 5.5" />
    </>
  ),
  star: <path d="m12 3.8 2.1 4.4 4.8.7-3.5 3.3.8 4.8L12 15.1 7.8 17l.8-4.8L5.1 8.9l4.8-.7L12 3.8Z" />,
  flame: <path d="M12 21c3.2 0 5.5-2.4 5.5-5.8 0-3.2-2.4-5-3.4-7.4-.8 2.4-2.6 3.2-3.4 3.2.1-2.4-.8-4.2-1.7-5.8C7.2 7.6 5.5 10 5.5 13.2 5.5 17.6 8.4 21 12 21Z" />,
  meter: (
    <>
      <path d="M4.5 16.5a8 8 0 0 1 15 0" />
      <path d="M12 16.5 16 9" />
    </>
  ),
  wire: <path d="M3 12c2.2-5 4.2 5 6.5 0S14 17 17.2 12 21 7 21 7" />,
  expand: (
    <>
      <path d="M9 4.5H4.5V9" />
      <path d="M15 4.5h4.5V9" />
      <path d="M19.5 15v4.5H15" />
      <path d="M9 19.5H4.5V15" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="6.5" />
      <circle cx="12" cy="12" r="1.6" />
      <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2" />
    </>
  ),
};

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={className ? `icon ${className}` : "icon"} viewBox="0 0 24 24" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
