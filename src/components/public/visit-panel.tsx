import { getTranslations } from "next-intl/server";
import { NavLink } from "@/components/public/nav-link";
import { pub } from "@/components/public/ui";

/** The closing invitation just above the footer: plan a visit, or get directions. */
export async function VisitPanel({ title, body }: { title: string; body: string }) {
  const t = await getTranslations("Home");
  return (
    <section aria-labelledby="visit-panel-title" className={`${pub.wide} pt-12`}>
      <div className="rounded-xl bg-azure-100 p-5 sm:p-8 md:flex md:items-center md:justify-between md:gap-8">
        <div>
          <h2 id="visit-panel-title" className="text-3xl font-medium leading-tight tracking-tight text-azure-900">
            {title}
          </h2>
          <p className="mt-1">{body}</p>
        </div>
        <p className="mt-5 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
          <NavLink href="/visit" className={pub.pillPrimary}>
            {t("newHereLink")}
          </NavLink>
          <NavLink href="/church-finder" className={`${pub.pill} bg-white`}>
            {t("directions")}
          </NavLink>
        </p>
      </div>
    </section>
  );
}
