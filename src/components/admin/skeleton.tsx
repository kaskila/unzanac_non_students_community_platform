import { getTranslations } from "next-intl/server";
import { ui } from "@/components/admin/ui";

// Placeholders shown while parts of the admin load. The shapes are hidden from screen readers,
// which read "Loading…" instead.

export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`block rounded-md bg-azure-100 motion-safe:animate-pulse ${className}`} />;
}

export async function LoadingText() {
  const t = await getTranslations("Admin");
  return <span className="sr-only">{t("loading")}</span>;
}

/** Lines of text, for a card whose heading is already there. */
export function SkeletonRows({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4">
      <LoadingText />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-3 w-2/5" />
        </div>
      ))}
    </div>
  );
}

/** A whole page: its title and three cards. */
export function PageSkeleton() {
  return (
    <div className="space-y-6">
      <LoadingText />
      <Skeleton className="h-9 w-56 max-w-full" />
      {[0, 1, 2].map((i) => (
        <div key={i} aria-hidden="true" className={`${ui.card} space-y-3`}>
          <Skeleton className="h-5 w-3/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/5" />
        </div>
      ))}
    </div>
  );
}

/** Holds the menu's place: the Menu button on phones, the list of links on computers. */
export function MenuSkeleton() {
  return (
    <>
      <span aria-hidden="true" className="h-11 w-24 rounded-lg border-2 border-white/60 lg:hidden" />
      <div aria-hidden="true" className="hidden flex-1 space-y-4 px-6 pt-5 lg:block">
        {["w-2/5", "w-4/5", "w-3/5", "w-2/5", "w-3/5", "w-4/5", "w-1/2", "w-3/5"].map((width, i) => (
          <Skeleton key={i} className={`h-4 ${width}`} />
        ))}
      </div>
    </>
  );
}
