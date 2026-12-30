import type { ReactNode } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { NavLink } from "@/components/public/nav-link";
import { NearPicture } from "@/components/public/near-picture";
import { pub } from "@/components/public/ui";
import { formatBytes, kindLabel } from "@/lib/file-rules";
import { materialPhoto } from "@/lib/material-photo";
import type { getPublicMaterials } from "@/server/public";

type Material = Awaited<ReturnType<typeof getPublicMaterials>>[number];

// Outline icons (24×24) in the same style as the announcements' icons.
const NOTES: ReactNode = (
  <>
    <path d="M9 18V6l10-2v12M9 9l10-2" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="16.5" cy="16" r="2.5" />
  </>
);
const PICTURE: ReactNode = (
  <>
    <path d="M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 4" />
    <circle cx="15.5" cy="9" r="1.5" />
  </>
);
const PAGE: ReactNode = <path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />;

function fileIcon(mimeType: string | undefined) {
  if (mimeType?.startsWith("audio/")) return NOTES;
  if (mimeType?.startsWith("image/")) return PICTURE;
  return PAGE;
}

/** One download in a list: its picture or an icon for its kind, its type and size, tappable all over. */
export async function MaterialCard({ material: m }: { material: Material }) {
  const [t, format] = await Promise.all([getTranslations("Resources"), getFormatter()]);
  const photo = materialPhoto(m);
  return (
    <li className={`${pub.linkCard} flex gap-3 shadow-sm hover:border-azure-300`}>
      {photo ? (
        <NearPicture {...photo} sizes="80px" className="w-20 shrink-0 self-start overflow-hidden rounded border border-line bg-azure-100" />
      ) : (
        <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-azure-100 text-azure-700">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 fill-none stroke-current stroke-[1.5] [stroke-linecap:round] [stroke-linejoin:round]">
            {fileIcon(m.currentFile?.mimeType)}
          </svg>
        </span>
      )}
      <div className="min-w-0 flex-1">
        {/* azure-700, not azure-500: the lighter blue fails contrast at this size. */}
        <h3 className="break-words text-[17px] font-normal leading-snug text-azure-700 sm:text-lg sm:leading-snug">
          <NavLink href={`/resources/${m.slug}`} className={`${pub.cardLink} no-underline`}>
            {m.title}
          </NavLink>
        </h3>
        {m.currentFile && (
          <p className="mt-1 text-sm text-muted">
            {kindLabel(m.currentFile.mimeType)} · {formatBytes(m.currentFile.sizeBytes)}
            {/* Would wrap on phones; the resource's own page shows it. */}
            <span className="max-sm:hidden"> · {t("updated", { date: format.dateTime(m.currentFile.uploadedAt, { dateStyle: "medium" }) })}</span>
          </p>
        )}
      </div>
    </li>
  );
}
