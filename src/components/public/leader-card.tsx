import { getTranslations } from "next-intl/server";
import { NearPicture } from "@/components/public/near-picture";
import { initials, leaderPhoto, type LeaderPhotoSource } from "@/lib/leaders";

export type PublicLeader = LeaderPhotoSource & { role: string; message: string | null };
type Props = { leader: PublicLeader; rectorName: string };

/** The portrait, or the person's initials in a circle until there is one. */
async function Portrait({ leader, rectorName, sizes }: Props & { sizes: string }) {
  const t = await getTranslations("About");
  const photo = leaderPhoto(leader, rectorName);
  if (photo) return <NearPicture {...photo} alt={t("portrait", { name: leader.name })} sizes={sizes} className="w-full bg-azure-100" />;
  return (
    <div aria-hidden="true" className="flex aspect-[4/5] w-full items-center justify-center bg-azure-100">
      <span className="flex aspect-square w-3/5 items-center justify-center rounded-full bg-azure-700 text-3xl font-semibold text-white">
        {initials(leader.name)}
      </span>
    </div>
  );
}

/**
 * A grid of people: portrait, name, role. While nobody in it has a photo, the cards are short rows
 * with the initials beside the name, so the page isn't full of tall empty panels.
 */
export function LeaderGrid({ leaders, rectorName }: { leaders: PublicLeader[]; rectorName: string }) {
  const withPhotos = leaders.some((l) => leaderPhoto(l, rectorName));
  return (
    <ul
      className={`grid gap-3 sm:gap-4 ${
        withPhotos
          ? "grid-cols-[repeat(auto-fill,minmax(min(9rem,100%),1fr))] sm:grid-cols-3 lg:grid-cols-4"
          : "sm:grid-cols-2 lg:grid-cols-3"
      }`}
    >
      {leaders.map((l) => (
        <li key={l.id} className={`overflow-hidden rounded-xl border border-line bg-white shadow-sm ${withPhotos ? "" : "flex items-center gap-3 p-4"}`}>
          {withPhotos ? (
            <Portrait leader={l} rectorName={rectorName} sizes="(min-width: 1024px) 260px, (min-width: 640px) 33vw, 50vw" />
          ) : (
            <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-azure-700 text-xl font-semibold text-white">
              {initials(l.name)}
            </span>
          )}
          <div className={withPhotos ? "p-3 sm:p-4" : "min-w-0"}>
            <h3 className="font-semibold leading-snug text-azure-900 [overflow-wrap:anywhere]">{l.name}</h3>
            <p className="text-sm text-muted">{l.role}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The first minister (the Rector): a large portrait beside the role, name and greeting. */
export function LeadMinister({ leader, rectorName }: Props) {
  return (
    <div className="overflow-hidden rounded-xl border-2 border-azure-500 bg-white shadow-sm sm:grid sm:grid-cols-[16rem_minmax(0,1fr)]">
      <div className="bg-azure-100">
        <div className="mx-auto w-full max-w-64">
          <Portrait leader={leader} rectorName={rectorName} sizes="256px" />
        </div>
      </div>
      <div className="border-t-2 border-azure-500 p-5 sm:self-stretch sm:border-l-2 sm:border-t-0 sm:p-8 sm:content-center">
        <p className="font-semibold uppercase tracking-wide text-azure-700">{leader.role}</p>
        <h3 className="mt-1 text-3xl font-medium leading-tight tracking-tight text-azure-900">{leader.name}</h3>
        {leader.message && <p className="mt-4 whitespace-pre-line text-lg">{leader.message}</p>}
      </div>
    </div>
  );
}
