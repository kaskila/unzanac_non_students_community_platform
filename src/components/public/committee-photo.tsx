import type { ReactNode } from "react";
import { NearPicture } from "@/components/public/near-picture";
import { committeePhoto, type CommitteePhotoSource } from "@/lib/committee-photo";

// Simple outline icons (24×24) for committees without a photo; one picture per seeded committee.
const ICONS: Record<string, ReactNode> = {
  // Clipboard with ticks
  organizing: <path d="M9 4H6v17h12V4h-3M9 3h6v3H9zM9 11l1 1 2-2M9 16l1 1 2-2M14 11h2M14 16h2" />,
  // Speech bubble
  testify: <path d="M4 5h16v11h-8l-4 4v-4H4zM8 9h8M8 12h5" />,
  // Flower
  flowering: (
    <>
      <circle cx="12" cy="8" r="2" />
      <path d="M12 6a2.5 2.5 0 1 0-2 2 2.5 2.5 0 1 0 2 2 2.5 2.5 0 1 0 2-2 2.5 2.5 0 1 0-2-2ZM12 11v10M12 18c0-3 2-4 5-4 0 3-2 4-5 4ZM12 20c0-2-1.5-3-4-3 0 2 1.5 3 4 3Z" />
    </>
  ),
  // Two joined notes
  music: (
    <>
      <path d="M9 18V6l10-2v12M9 9l10-2" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="16.5" cy="16" r="2.5" />
    </>
  ),
  // First-aid case
  "first-aid": <path d="M3 8h18v12H3zM9 8V5h6v3M12 11v6M9 14h6" />,
  // Fork and knife
  catering: <path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.5 1.5-3.5 4.5-3.5 8.5H17" />,
  // Camera
  "comms-media": (
    <>
      <path d="M3 7h4l2-3h6l2 3h4v12H3z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  // Open book
  "drama-poetry": <path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2ZM12 6v14" />,
  // Document and pen lines
  secretariat: <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
};

// People: any committee added later.
const DEFAULT_ICON = (
  <>
    <circle cx="9" cy="8" r="3" />
    <path d="M3 20c0-4 2.5-6 6-6s6 2 6 6M15 5.2a3 3 0 0 1 0 5.6M17 14.5c2.5.7 4 2.5 4 5.5" />
  </>
);

export function CommitteeIcon({ slug, className }: { slug: string; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] ${className}`}>
      {ICONS[slug] ?? DEFAULT_ICON}
    </svg>
  );
}

/** The committee's banner: its photo, or an Azure panel with an icon until an admin adds one. */
export function CommitteePhoto({ committee, sizes, className = "" }: { committee: CommitteePhotoSource; sizes: string; className?: string }) {
  const photo = committeePhoto(committee);
  if (photo) return <NearPicture {...photo} sizes={sizes} className={`w-full bg-azure-100 ${className}`} />;
  return (
    <div className={`flex aspect-[16/7] w-full items-center justify-center bg-azure-100 text-azure-700 ${className}`}>
      <CommitteeIcon slug={committee.slug} className="size-14 stroke-[1.25]" />
    </div>
  );
}
