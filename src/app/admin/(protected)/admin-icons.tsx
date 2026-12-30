import type { ReactNode } from "react";

// Kept out of the "use client" menu so the dashboard (server) can use them too.
// Outline icons (24×24), in the same style as the public site.
export const ADMIN_ICONS: Record<string, ReactNode> = {
  "/admin": <path d="M4 11 12 4l8 7M6 10v10h12V10M10 20v-6h4v6" />,
  "/admin/announcements": <path d="M4 10v4h3l9 5V5l-9 5zM7 14l1.5 6h3L10 15.7M19 9.5a4 4 0 0 1 0 5" />,
  "/admin/events": <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" />,
  "/admin/media": <path d="M3 5h18v14H3zM10 9v6l5-3z" />,
  "/admin/resources": <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  "/admin/committees": (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-4 2.5-6 6-6s6 2 6 6M15 5.2a3 3 0 0 1 0 5.6M17 14.5c2.5.7 4 2.5 4 5.5" />
    </>
  ),
  "/admin/content": <path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />,
  "/admin/home-photos": <path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M15 9h.01" />,
  "/admin/about-photos": <path d="M7 3h14v12H7zM7 12l4-4 3 3 2-2 5 4M3 7v14h14" />,
  "/admin/leadership": (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.5 3-7 8-7s8 2.5 8 7" />
    </>
  ),
  "/admin/register": <path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h4" />,
  "/admin/users": <path d="M12 3l8 3v6c0 4.5-3.5 7.5-8 9-4.5-1.5-8-4.5-8-9V6zM9 12l2 2 4-4" />,
  "/admin/audit": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
};
