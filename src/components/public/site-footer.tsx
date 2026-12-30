import { getTranslations } from "next-intl/server";
import { NavLink } from "@/components/public/nav-link";
import { SocialIcon } from "@/components/public/social-icon";
import { getSiteContent } from "@/server/public";

// Footer from the congregation's design: an Azure band with the emblem, the church's name and the
// social links. White on Azure is 3.27:1, so every text here is WCAG "large": 24px+, or 18.7px+ bold.

export async function SiteFooter() {
  const [t, site] = await Promise.all([getTranslations("Footer"), getSiteContent()]);
  const social = (
    [
      { name: "youtube", href: site.social.youtube, label: t("youtube") },
      { name: "tiktok", href: site.social.tiktok, label: t("tiktok") },
      { name: "facebook", href: site.social.facebook, label: t("facebook") },
      { name: "whatsapp", href: site.social.whatsappChannel, label: t("whatsappChannel") },
    ] as const
  ).filter((link) => link.href);

  return (
    <footer className="mx-auto w-full max-w-6xl bg-azure-500 text-white sm:mb-6">
      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-6 px-6 py-8 text-center md:grid-cols-[auto_1fr_auto] md:text-left">
        <div className="mx-auto w-fit rounded-2xl border-2 border-white p-2 md:mx-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/emblem-80.webp" width={64} height={64} alt={t("emblemAlt")} className="size-16 rounded-lg" />
        </div>

        <p className="mx-auto w-fit text-center">
          <span className="block border-b-2 border-white px-2 pb-1 text-[26px] font-bold uppercase leading-tight">{t("church")}</span>
          <span className="mt-1 block text-2xl uppercase">{t("congregation")}</span>
        </p>

        <div className="space-y-3">
          {social.length > 0 && (
            <ul className="mx-auto flex w-fit flex-wrap justify-center gap-2 rounded-[2rem] border-2 border-white px-3 py-1.5 md:ml-auto md:mr-0">
              {social.map((link) => (
                <li key={link.name}>
                  <a href={link.href} rel="noopener" aria-label={link.label} className="flex size-11 items-center justify-center rounded-full">
                    <SocialIcon name={link.name} />
                  </a>
                </li>
              ))}
            </ul>
          )}
          <ul className="flex flex-wrap justify-center gap-x-6 md:justify-end">
            <li>
              <NavLink href="/privacy" className="inline-flex min-h-11 items-center text-[18.7px] font-bold uppercase text-white no-underline hover:underline">
                {t("privacy")}
              </NavLink>
            </li>
            <li>
              <NavLink href="/terms" className="inline-flex min-h-11 items-center text-[18.7px] font-bold uppercase text-white no-underline hover:underline">
                {t("terms")}
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
