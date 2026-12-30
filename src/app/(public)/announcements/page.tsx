import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AnnouncementCard } from "@/components/public/announcement-card";
import { NavLink } from "@/components/public/nav-link";
import { PageHeader, pub } from "@/components/public/ui";
import { getLiveAnnouncements, getSiteContent } from "@/server/public";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Announcements");
  return { title: t("title") };
}

export default async function AnnouncementsPage() {
  const [t, announcements, site] = await Promise.all([getTranslations("Announcements"), getLiveAnnouncements(), getSiteContent()]);
  const sections = [
    { id: "pinned", title: t("pinnedTitle"), items: announcements.filter((a) => a.pinned) },
    { id: "latest", title: t("latestTitle"), items: announcements.filter((a) => !a.pinned) },
  ].filter((s) => s.items.length > 0);
  const whatsapp = site.social.whatsappChannel;

  return (
    <div className={pub.container}>
      <PageHeader title={t("title")} intro={t("intro")} />
      {sections.length === 0 ? (
        <div className="rounded-xl bg-azure-50 p-5">
          <p>{t("empty")}</p>
          <NavLink href="/events" className={`mt-4 ${pub.secondary}`}>
            {t("seeActivities")}
          </NavLink>
        </div>
      ) : (
        <div className="space-y-8">
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={`${section.id}-title`}>
              <h2 id={`${section.id}-title`} className={`${pub.h2} mb-3`}>
                {section.title}
              </h2>
              <ul className="space-y-3">
                {section.items.map((a) => (
                  <AnnouncementCard key={a.slug} announcement={a} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      {whatsapp && (
        <section aria-labelledby="whatsapp-title" className="mt-10 rounded-xl border border-line border-l-4 border-l-azure-500 bg-white p-5">
          <h2 id="whatsapp-title" className={pub.h2}>
            {t("whatsappTitle")}
          </h2>
          <p className="mt-1">{t("whatsappBody")}</p>
          <a href={whatsapp} rel="noopener" className={`mt-4 ${pub.primary}`}>
            {t("whatsappLink")}
          </a>
        </section>
      )}
    </div>
  );
}
