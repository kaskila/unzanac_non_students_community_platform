import { getTranslations } from "next-intl/server";
import { CommitteeIcon, CommitteePhoto } from "@/components/public/committee-photo";
import { NavLink } from "@/components/public/nav-link";
import { pub } from "@/components/public/ui";
import { committeePhoto } from "@/lib/committee-photo";
import { excerpt } from "@/lib/markdown";
import type { getPublicCommittees } from "@/server/public";

type CommitteeCardProps = {
  committee: Awaited<ReturnType<typeof getPublicCommittees>>[number];
  sizes: string;
  heading?: "h2" | "h3";
  compact?: boolean;
  className?: string;
};

/**
 * A committee's photo (or icon), name and short description; tapping anywhere opens its page.
 * `compact` (home page) shows a small icon beside the name on phones when
 * there is no photo; wider screens keep the tall panel, so cards in one row match.
 */
export async function CommitteeCard({ committee: c, sizes, heading: Heading = "h2", compact = false, className = "" }: CommitteeCardProps) {
  const t = await getTranslations("Committees");
  const smallIcon = compact && !committeePhoto(c);
  return (
    <li
      className={`relative flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm focus-within:border-azure-700 hover:border-azure-300 active:bg-azure-50 ${className}`}
    >
      <CommitteePhoto committee={c} sizes={sizes} className={smallIcon ? "max-sm:hidden" : ""} />
      <div className="flex flex-1 items-center gap-3 p-4">
        {smallIcon && (
          <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-azure-100 text-azure-700 sm:hidden">
            <CommitteeIcon slug={c.slug} className="size-8 stroke-[1.5]" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <Heading className={pub.h3}>
            <NavLink href={`/committees/${c.slug}`} className={`${pub.cardLink} text-azure-900 no-underline`}>
              {c.name}
            </NavLink>
          </Heading>
          {c.description && <p className="mt-1">{excerpt(c.description, 120)}</p>}
          {c.meetingInfo && (
            <p className="mt-1 text-sm text-muted">
              <span className="font-semibold">{t("meets")}:</span> {c.meetingInfo}
            </p>
          )}
        </div>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0 fill-none stroke-azure-700 stroke-2">
          <path d="m9 5 7 7-7 7" />
        </svg>
      </div>
    </li>
  );
}
