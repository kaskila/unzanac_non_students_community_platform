import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CommitteeCard } from "@/components/public/committee-card";
import { JoinCommittee } from "@/components/public/join-committee";
import { PageHeader } from "@/components/public/ui";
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
          <CommitteeCard key={c.slug} committee={c} sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw" />
        ))}
      </ul>
      <JoinCommittee hint={t("joinAnyHint")} />
    </div>
  );
}
