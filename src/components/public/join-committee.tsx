import { getTranslations } from "next-intl/server";
import { NavLink } from "@/components/public/nav-link";
import { pub } from "@/components/public/ui";

/** "Want to join?" panel at the end of the committees pages. */
export async function JoinCommittee({ hint }: { hint: string }) {
  const t = await getTranslations("Committees");
  return (
    <section aria-labelledby="join-title" className="mt-10 rounded-xl border border-line border-l-4 border-l-azure-500 bg-white p-5">
      <h2 id="join-title" className={pub.h2}>
        {t("joinTitle")}
      </h2>
      <p className="mt-1">{hint}</p>
      <NavLink href="/contact" className={`mt-4 ${pub.primary}`}>
        {t("joinLink")}
      </NavLink>
    </section>
  );
}
