import type { ReactNode } from "react";

// Simplified brand marks (24×24) in their own colours; each sits on its brand-coloured circle.
const ICONS: Record<"youtube" | "tiktok" | "facebook" | "whatsapp", { bg: string; mark: ReactNode }> = {
  youtube: {
    bg: "#ff0000",
    mark: <path d="M10 8.5v7l6-3.5z" fill="#ffffff" />,
  },
  tiktok: {
    bg: "#000000",
    mark: (
      <path
        d="M13.6 5h2.2c.3 1.6 1.4 2.7 3 2.9v2.2a5.3 5.3 0 0 1-3-.9v4.9a4.4 4.4 0 1 1-4.4-4.4h.4v2.3a2.1 2.1 0 1 0 1.8 2.1z"
        fill="#ffffff"
      />
    ),
  },
  facebook: {
    bg: "#1877f2",
    mark: (
      <path
        d="M13.4 20v-6.2h2.1l.3-2.5h-2.4V9.8c0-.7.2-1.2 1.2-1.2h1.3V6.4c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.8H8.7v2.5h2.1V20z"
        fill="#ffffff"
      />
    ),
  },
  whatsapp: {
    bg: "#25d366",
    mark: (
      <>
        <path d="M12 5.2a6.8 6.8 0 0 0-5.9 10.2L5.2 19l3.7-1A6.8 6.8 0 1 0 12 5.2Z" fill="none" stroke="#ffffff" strokeWidth="1.5" />
        <path
          d="M9.6 8.9c.2-.4.4-.4.6-.4h.4c.1 0 .3 0 .4.3l.6 1.4c0 .1.1.3 0 .4l-.3.5-.3.3c-.1.1-.2.2-.1.4.4.7 1.3 1.6 2.1 2 .2.1.3.1.4 0l.6-.7c.1-.2.3-.2.4-.1l1.3.7c.2.1.3.1.3.2 0 .2 0 .8-.3 1.1-.3.4-1 .7-1.5.7-.5 0-1.2-.1-2.6-.9a8 8 0 0 1-2.4-2.7c-.4-.7-.6-1.4-.4-2 .1-.5.5-.9.7-1z"
          fill="#ffffff"
        />
      </>
    ),
  },
};

export function SocialIcon({ name, className = "size-11" }: { name: keyof typeof ICONS; className?: string }) {
  const icon = ICONS[name];
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      {name === "youtube" ? <rect x="1" y="4" width="22" height="16" rx="5" fill={icon.bg} /> : <circle cx="12" cy="12" r="11" fill={icon.bg} />}
      {icon.mark}
    </svg>
  );
}
