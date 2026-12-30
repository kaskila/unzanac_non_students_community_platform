import { NavLink } from "@/components/public/nav-link";
import { getTranslations } from "next-intl/server";
import { StatusBadge } from "@/components/admin/fields";
import { ui } from "@/components/admin/ui";
import { LEADER_TEAMS } from "@/lib/leaders";
import { listLeadersForAdmin } from "@/server/services/leaders";
import { requirePermission } from "@/server/session";

export default async function LeadershipPage() {
  await requirePermission("site.edit");
  const [t, leaders] = await Promise.all([getTranslations("Admin.leadership"), listLeadersForAdmin()]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={ui.h1}>{t("title")}</h1>
        <NavLink href="/admin/leadership/new" className={ui.primary}>
          {t("new")}
        </NavLink>
      </div>
      <p className={ui.muted}>{t("intro")}</p>
      {LEADER_TEAMS.map((team) => {
        const people = leaders.filter((l) => l.team === team);
        return (
          <section key={team} aria-labelledby={`${team}-title`} className="space-y-3">
            <h2 id={`${team}-title`} className={ui.h2}>
              {t(`teams.${team}`)}
            </h2>
            {people.length === 0 ? (
              <p className={ui.muted}>{t(`empty.${team}`)}</p>
            ) : (
              <ul className="space-y-3">
                {people.map((l) => (
                  <li key={l.id} className={`${ui.card} flex flex-wrap items-center justify-between gap-3`}>
                    <div>
                      <p className="font-bold">
                        <NavLink href={`/admin/leadership/${l.id}`}>{l.name}</NavLink>
                      </p>
                      <p className="text-sm text-muted">{l.role}</p>
                    </div>
                    <span className="flex flex-wrap gap-2">
                      {!l.photoVersion && <StatusBadge tone="muted">{t("noPhoto")}</StatusBadge>}
                      {!l.isPublic && <StatusBadge tone="muted">{t("hidden")}</StatusBadge>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
