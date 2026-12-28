import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CommitteePhoto } from "@/components/public/committee-photo";
import { JoinCommittee } from "@/components/public/join-committee";
import { NavLink } from "@/components/public/nav-link";
import { PageHeader, pub } from "@/components/public/ui";
import { excerpt } from "@/lib/markdown";
import { getPublicCommittees } from "@/server/public";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Committees");
  return { title: t("title") };
}

export default async function CommitteesPage() {
  const [t, committees] = await Promise.all([getTranslations("Committees"), getPublicCommittees()]);
  return (
    <div className="mx-auto w-full max-w-5xl px-4">
      <PageHeader title={t("title")} intro={t("intro")} />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {committees.map((c) => (
          <li
            key={c.slug}
            className="relative flex flex-col overflow-hidden rounded-xl border border-line bg-white shadow-sm focus-within:border-azure-700 hover:border-azure-300 active:bg-azure-50"
          >
            <CommitteePhoto committee={c} sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw" />
            <div className="flex flex-1 items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <h2 className={pub.h3}>
                  <NavLink href={`/committees/${c.slug}`} className={`${pub.cardLink} text-azure-900 no-underline`}>
                    {c.name}
                  </NavLink>
                </h2>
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
        ))}
      </ul>
      <JoinCommittee hint={t("joinAnyHint")} />
    </div>
  );
}
