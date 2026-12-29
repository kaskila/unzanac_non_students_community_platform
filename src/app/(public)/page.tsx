import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { AnnouncementCard } from "@/components/public/announcement-card";
import { CommitteeCard } from "@/components/public/committee-card";
import { DateBlock } from "@/components/public/date-block";
import { HeroCarousel } from "@/components/public/hero-carousel";
import { NavLink } from "@/components/public/nav-link";
import { ScheduleList } from "@/components/public/schedule";
import { VideoPlayer } from "@/components/public/video";
import { WelcomeSection } from "@/components/public/welcome";
import { ContactList, OccurrenceBadges, pub, When } from "@/components/public/ui";
import { formatBytes, kindLabel } from "@/lib/file-rules";
import { defaultHeroSlides, heroImageUrl, heroSrcSet, type CarouselSlide } from "@/lib/hero";
import {
  getLiveAnnouncements,
  getPublicCommittees,
  getNextService,
  getRegularSchedule,
  getSiteContent,
  getHeroSlides,
  getHomeVideo,
  getLiveNow,
  getPublicMaterials,
  getUpcomingEvents,
} from "@/server/public";

const LATEST_ANNOUNCEMENTS = 2; // pinned ones come first and count too
const THIS_WEEK_EVENTS = 5;
const PHONE_COMMITTEES = 2; // in the order set under Admin → Committees
const WIDE_COMMITTEES = 3; // one full row on a computer
const NEWEST_RESOURCES = 3;

// The same width as the photos and the welcome section.
const wide = "mx-auto w-full max-w-6xl px-4 md:px-6";
// As many equal columns as fit; one card alone fills the row.
const cards = "grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(20rem,100%),1fr))]";
// A button on the dark band.
const onDark =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-white px-5 font-semibold text-azure-900 no-underline hover:bg-azure-100 focus-visible:outline-white";

// Home page (docs/PLAN.md §3, "Home page sections"). All data comes from cached reads, so the
// page is prerendered and refreshed when admins publish (src/server/public.ts).
export default async function HomePage() {
  const [t, site, nextService, announcements, upcoming, schedule, committees, video, materials, live, uploaded] = await Promise.all([
    getTranslations("Home"),
    getSiteContent(),
    getNextService(),
    getLiveAnnouncements(LATEST_ANNOUNCEMENTS + 1),
    getUpcomingEvents(7, THIS_WEEK_EVENTS + 1),
    getRegularSchedule(),
    getPublicCommittees(),
    getHomeVideo(),
    getPublicMaterials(),
    getLiveNow(),
    getHeroSlides(),
  ]);
  // Admins' uploads (Admin → Home photos) replace the built-in congregation photos.
  const heroSlides: CarouselSlide[] = uploaded.length
    ? uploaded.map((s) => ({
        id: s.id,
        alt: s.alt,
        src: heroImageUrl(s.id, s.version, 960),
        srcSet: heroSrcSet(s.id, s.version),
        avifSrcSet: heroSrcSet(s.id, s.version, "avif"),
      }))
    : defaultHeroSlides();
  // The next service already has its own card at the top, so "This week" lists everything else.
  const thisWeek = upcoming
    .filter((d) => !(d.event.slug === nextService?.event.slug && d.occurrence.start.getTime() === nextService.occurrence.start.getTime()))
    .slice(0, THIS_WEEK_EVENTS);

  return (
    <>
      {live.map(({ event }) => (
        <p key={event.slug} role="status" className="bg-danger px-4 py-3 text-center font-semibold text-white">
          <span aria-hidden="true">● </span>
          {t("liveNow", { title: event.title })}{" "}
          <a href={event.livestreamUrl!} rel="noopener" className="text-white">
            {t("watchLive")}
          </a>
        </p>
      ))}
      {heroSlides.length > 0 && (
        <HeroCarousel
          slides={heroSlides}
          labels={{
            region: t("photos"),
            previous: t("previousPhoto"),
            next: t("nextPhoto"),
            slide: t("photoOf", { n: "{n}", count: "{count}" }),
            pause: t("pausePhotos"),
            play: t("playPhotos"),
          }}
        />
      )}
      {/* Before the welcome: when and where to come is what most visitors want first. */}
      <section aria-labelledby="next-service-title" className={`${wide} pt-6`}>
        {nextService ? (
          <div className="rounded-xl border-2 border-azure-500 bg-white p-4 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-5" data-testid="next-service">
            <div className="flex gap-4">
              <DateBlock date={nextService.occurrence.start} large />
              <div className="min-w-0 flex-1 space-y-1">
                <h2 id="next-service-title" className="font-semibold text-azure-700">
                  {t("nextServiceTitle")}
                </h2>
                <p className="text-xl font-bold leading-snug">
                  <NavLink href={`/events/${nextService.event.slug}`} className="text-azure-900 no-underline hover:underline">
                    {nextService.event.title}
                  </NavLink>
                </p>
                <p className="font-semibold">
                  <When start={nextService.occurrence.start} end={nextService.occurrence.end} />
                </p>
                <p className={pub.muted}>{nextService.event.venue}</p>
                <OccurrenceBadges cancelled={false} moved={nextService.occurrence.moved} note={nextService.occurrence.note} />
              </div>
            </div>
            <p className="mt-4 flex flex-wrap gap-3 sm:mt-0 sm:shrink-0">
              <NavLink href="/church-finder" className={pub.primary}>
                {t("directions")}
              </NavLink>
              <a href={`/events/${nextService.event.slug}/ics`} className={pub.secondary}>
                {t("addToCalendar")}
              </a>
            </p>
          </div>
        ) : (
          <div className={pub.card}>
            <h2 id="next-service-title" className="text-lg font-bold text-azure-900">
              {t("nextServiceTitle")}
            </h2>
            <p className={pub.muted}>{t("nextServicePending")}</p>
          </div>
        )}
      </section>

      <WelcomeSection welcome={site.hero} portraitAlt={t("rectorPortrait", { role: site.hero.leaderRole, name: site.hero.leaderName })} />

      {/* Announcements and this week only appear when there is something to show. */}
      {announcements.length > 0 && (
        <HomeSection
          id="announcements-title"
          title={t("announcementsTitle")}
          more={announcements.length > LATEST_ANNOUNCEMENTS && { href: "/announcements", label: t("moreAnnouncements") }}
        >
          <ul className={cards}>
            {announcements.slice(0, LATEST_ANNOUNCEMENTS).map((a) => (
              <AnnouncementCard key={a.slug} announcement={a} compact />
            ))}
          </ul>
        </HomeSection>
      )}

      {thisWeek.length > 0 && (
        <HomeSection id="week-title" title={t("thisWeekTitle")} more={{ href: "/events", label: t("allEvents") }}>
          <ul className={cards}>
            {thisWeek.map(({ event, occurrence }) => (
              <li
                key={`${event.slug}-${occurrence.originalStart.toISOString()}`}
                className={`${pub.linkCard} flex gap-3 shadow-sm hover:border-azure-300`}
              >
                <DateBlock date={occurrence.start} />
                <div className="min-w-0 flex-1">
                  <h3 className={pub.h3}>
                    <NavLink href={`/events/${event.slug}`} className={`${pub.cardLink} text-azure-900 no-underline`}>
                      {event.title}
                    </NavLink>
                  </h3>
                  <p>
                    <When start={occurrence.start} end={occurrence.end} />
                  </p>
                  <p className="text-sm text-muted">{event.venue}</p>
                  <OccurrenceBadges cancelled={occurrence.cancelled} moved={occurrence.moved} note={occurrence.note} />
                </div>
              </li>
            ))}
          </ul>
        </HomeSection>
      )}

      {schedule.length > 0 && (
        <HomeSection id="schedule-title" title={t("scheduleTitle")}>
          <ScheduleList events={schedule} />
        </HomeSection>
      )}

      {committees.length > 0 && (
        <HomeSection
          id="committees-title"
          title={t("committeesTitle")}
          intro={t("committeesIntro")}
          more={committees.length > PHONE_COMMITTEES && { href: "/committees", label: t("moreCommittees") }}
        >
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {committees.slice(0, WIDE_COMMITTEES).map((c, i) => (
              <CommitteeCard
                key={c.slug}
                committee={c}
                heading="h3"
                compact
                className={i >= PHONE_COMMITTEES ? "max-lg:hidden" : ""}
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
              />
            ))}
          </ul>
        </HomeSection>
      )}

      {(video || site.social.youtube) && (
        <section aria-labelledby="watch-title" className={`${wide} pt-12`}>
          <div className={`rounded-xl bg-azure-900 p-5 text-white sm:p-8 ${video ? "grid gap-6 md:grid-cols-2 md:items-center" : "sm:flex sm:items-center sm:justify-between sm:gap-8"}`}>
            <div className="flex items-start gap-4">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-azure-900">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-8 fill-current">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              <div className="min-w-0">
                <h2 id="watch-title" className="text-3xl font-medium leading-tight tracking-tight">
                  {t("watchTitle")}
                </h2>
                <p className="mt-1">{t("watchBody")}</p>
                {video && (
                  <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <NavLink href="/watch" className={onDark}>
                      {t("moreVideos")}
                    </NavLink>
                    {site.social.youtube && (
                      <a href={site.social.youtube} rel="noopener" className="inline-flex min-h-11 items-center text-white focus-visible:outline-white">
                        {t("watchLink")}
                      </a>
                    )}
                  </p>
                )}
              </div>
            </div>
            {video ? (
              // YouTube's link and focus ring sit on the dark band; Facebook videos bring their own light card.
              <div className={`min-w-0 space-y-3 ${video.source === "YOUTUBE" ? "[&_:focus-visible]:outline-white [&_a]:text-white" : ""}`}>
                <p className="font-semibold">{video.title}</p>
                <VideoPlayer video={video} />
              </div>
            ) : (
              <a href={site.social.youtube} rel="noopener" className={`mt-5 sm:mt-0 sm:shrink-0 ${onDark}`}>
                {t("watchLink")}
              </a>
            )}
          </div>
        </section>
      )}

      {materials.length > 0 && (
        <HomeSection id="resources-title" title={t("resourcesTitle")} more={{ href: "/resources", label: t("allResources") }}>
          <ul className={cards}>
            {materials.slice(0, NEWEST_RESOURCES).map((m) => (
              <li key={m.slug} className={`${pub.linkCard} shadow-sm hover:border-azure-300`}>
                <NavLink href={`/resources/${m.slug}`} className={`${pub.cardLink} font-semibold`}>
                  {m.title}
                </NavLink>
                {m.currentFile && (
                  <p className="text-sm text-muted">
                    {kindLabel(m.currentFile.mimeType)} · {formatBytes(m.currentFile.sizeBytes)}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </HomeSection>
      )}

      {site.contacts.items.length > 0 && (
        <HomeSection id="contacts-title" title={t("contactsTitle")}>
          <ContactList contacts={site.contacts.items} />
        </HomeSection>
      )}

      {site.verse.text && (
        <HomeSection id="verse-title" title={t("verseTitle")}>
          <figure className="border-l-4 border-azure-500 pl-4">
            <blockquote className="text-lg">{site.verse.text}</blockquote>
            {site.verse.reference && <figcaption className="mt-1 text-muted">{site.verse.reference}</figcaption>}
          </figure>
        </HomeSection>
      )}

      {/* Last, just above the footer: the invitation to come. */}
      <section aria-labelledby="new-title" className={`${wide} pt-12`}>
        <div className="rounded-xl bg-azure-100 p-5 sm:p-8 md:flex md:items-center md:justify-between md:gap-8">
          <div>
            <h2 id="new-title" className="text-3xl font-medium leading-tight tracking-tight text-azure-900">
              {t("newHereTitle")}
            </h2>
            <p className="mt-1">{t("newHereBody")}</p>
          </div>
          <p className="mt-5 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
            <NavLink href="/visit" className={pub.primary}>
              {t("newHereLink")}
            </NavLink>
            <NavLink href="/church-finder" className={pub.secondary}>
              {t("directions")}
            </NavLink>
          </p>
        </div>
      </section>
    </>
  );
}

/** A titled part of the home page. The "view more" button sits below the content on phones and beside the heading on wider screens. */
function HomeSection({
  id,
  title,
  intro,
  more,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  more?: { href: string; label: string } | false;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={`${wide} grid grid-cols-1 gap-4 pt-12 sm:grid-cols-[minmax(0,1fr)_auto]`}>
      <div>
        <h2 id={id} className={pub.h2}>
          {title}
        </h2>
        {intro && <p className={`mt-1 ${pub.muted}`}>{intro}</p>}
      </div>
      <div className="min-w-0 sm:col-span-2">{children}</div>
      {more && (
        <NavLink href={more.href} className={`justify-self-start sm:col-start-2 sm:row-start-1 sm:self-end ${pub.secondary}`}>
          {more.label}
        </NavLink>
      )}
    </section>
  );
}
