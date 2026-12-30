import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormatter, getTranslations } from "next-intl/server";
import { AnnouncementCard, AnnouncementIcon } from "@/components/public/announcement-card";
import { NearPicture } from "@/components/public/near-picture";
import { PageHeader, Prose, pub, ShareOnWhatsApp } from "@/components/public/ui";
import { uploadedPhoto } from "@/lib/hero";
import { excerpt } from "@/lib/markdown";
import { shareText } from "@/lib/share-text";
import { siteUrl } from "@/lib/site";
import { getLiveAnnouncement, getLiveAnnouncements } from "@/server/public";

const MORE = 3;

type Props = PageProps<"/announcements/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const announcement = await getLiveAnnouncement((await params).slug);
  if (!announcement) return {};
  return { title: announcement.title, description: excerpt(announcement.body, 160) };
}

export default async function AnnouncementPage({ params }: Props) {
  const t = await getTranslations("Content");
  return (
    <div className={pub.container}>
      <Suspense fallback={<p className="pt-8">{t("loading")}</p>}>
        <Announcement params={params} />
      </Suspense>
    </div>
  );
}

async function Announcement({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const [t, tc, format, announcement, latest] = await Promise.all([
    getTranslations("Announcements"),
    getTranslations("Content"),
    getFormatter(),
    getLiveAnnouncement(slug),
    getLiveAnnouncements(),
  ]);
  if (!announcement) notFound();
  const photo = uploadedPhoto(announcement);
  const more = latest.filter((a) => a.slug !== announcement.slug).slice(0, MORE);

  const url = siteUrl(`/announcements/${announcement.slug}`);
  return (
    <>
    <article>
      <PageHeader
        title={announcement.title}
        back={{ href: "/announcements", label: t("back") }}
        intro={
          <span className="flex items-center gap-3 pt-2">
            <AnnouncementIcon category={announcement.category} />
            <span>
              {[
                tc(`categories.${announcement.category}`),
                announcement.committee?.isPublic ? announcement.committee.name : null,
                announcement.publishAt ? format.dateTime(announcement.publishAt, { dateStyle: "long" }) : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          </span>
        }
      />
      {photo && (
        // The whole picture; tall posters stay under 45rem high on a computer.
        <div className="mb-6" style={{ maxWidth: `${((45 * photo.width) / photo.height).toFixed(2)}rem` }}>
          <NearPicture {...photo} sizes="(min-width: 768px) 736px, 100vw" className="w-full overflow-hidden rounded-xl bg-azure-100" />
        </div>
      )}
      <Prose source={announcement.body} />
      <p className="mt-6">
        <ShareOnWhatsApp button title={announcement.title} text={shareText({ title: announcement.title, body: announcement.body, url })} />
      </p>
    </article>
    {more.length > 0 && (
      <section aria-labelledby="more-title" className="mt-10 border-t border-line pt-8">
        <h2 id="more-title" className={`${pub.h2} mb-3`}>
          {t("more")}
        </h2>
        <ul className="space-y-3">
          {more.map((a) => (
            <AnnouncementCard key={a.slug} announcement={a} />
          ))}
        </ul>
      </section>
    )}
    </>
  );
}
