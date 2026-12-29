import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LeaderGrid, LeadMinister, type PublicLeader } from "@/components/public/leader-card";
import { PhotoSlider } from "@/components/public/photo-slider";
import { Prose, pub } from "@/components/public/ui";
import { VisitPanel } from "@/components/public/visit-panel";
import { defaultHeroSlides } from "@/lib/hero";
import { getHeroSlides, getPublicLeaders, getSiteContent } from "@/server/public";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  return { title: t("title") };
}

/**
 * About the congregation: photos, who we are, our story, the ministers and the youth leaders.
 * Edited under Admin → About photos, Site content and Leadership; empty parts are left out.
 */
export default async function AboutPage() {
  const [t, site, slides, leaders] = await Promise.all([
    getTranslations("About"),
    getSiteContent(),
    getHeroSlides("ABOUT"),
    getPublicLeaders(),
  ]);
  const { leaderName: rectorName, leaderRole: rectorRole } = site.hero;
  const ministers: PublicLeader[] = leaders.filter((l) => l.team === "MINISTERS");
  const youth = leaders.filter((l) => l.team === "YOUTH");
  // Until ministers are added, show the Rector named in the home page welcome.
  const [first, ...others] = ministers.length
    ? ministers
    : [{ id: "rector", name: rectorName, role: rectorRole, message: null, photoVersion: null }];
  // The built-in photos, starting with another one than the home page.
  const [homeFirst, ...rest] = defaultHeroSlides();
  const story = site.story.items;
  const { body, howWeRun } = site.about;

  return (
    <>
      <PhotoSlider uploaded={slides} builtIn={[...rest, homeFirst!]} />

      <div className={`${pub.wide} grid gap-4 pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10`}>
        <div>
          <h1 className={pub.h1}>{t("title")}</h1>
          <div aria-hidden="true" className="mt-4 h-1.5 w-24 rounded-full bg-azure-500" />
        </div>
        <Prose source={body} className="text-lg" />
      </div>

      {(story.length > 0 || howWeRun) && (
        <div className={`${pub.wide} grid gap-10 pt-12 ${story.length > 0 && howWeRun ? "md:grid-cols-2" : ""}`}>
          {story.length > 0 && (
            <section aria-labelledby="story-title">
              <h2 id="story-title" className={pub.h2}>
                {t("storyTitle")}
              </h2>
              <ol className="ml-2 mt-6 space-y-6 border-l-2 border-azure-300">
                {story.map((moment, i) => (
                  <li key={i} className="relative pl-6">
                    <span aria-hidden="true" className="absolute -left-[9px] top-1.5 size-4 rounded-full border-2 border-white bg-azure-700" />
                    <p className="text-lg font-bold text-azure-700">{moment.when}</p>
                    <p>{moment.text}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}
          {howWeRun && (
            <section aria-labelledby="run-title">
              <h2 id="run-title" className={pub.h2}>
                {t("howWeRunTitle")}
              </h2>
              <Prose source={howWeRun} className="mt-6" />
            </section>
          )}
        </div>
      )}

      <section aria-labelledby="ministers-title" className={`${pub.wide} pt-12`}>
        <h2 id="ministers-title" className={pub.h2}>
          {t("ministersTitle")}
        </h2>
        <p className={`mb-5 mt-1 ${pub.muted}`}>{t("ministersIntro")}</p>
        <LeadMinister leader={first!} rectorName={rectorName} />
        {others.length > 0 && (
          <div className="mt-4">
            <LeaderGrid leaders={others} rectorName={rectorName} />
          </div>
        )}
      </section>

      {youth.length > 0 && (
        <section aria-labelledby="youth-title" className="mt-12 bg-azure-50 py-10">
          <div className={pub.wide}>
            <h2 id="youth-title" className="text-3xl font-medium leading-tight tracking-tight text-azure-900">
              {t("youthTitle")}
            </h2>
            <p className="mb-5 mt-1">{t("youthIntro")}</p>
            <LeaderGrid leaders={youth} rectorName={rectorName} />
          </div>
        </section>
      )}

      <VisitPanel title={t("visitTitle")} body={t("visitBody")} />
    </>
  );
}
