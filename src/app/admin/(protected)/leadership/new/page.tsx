import { NavLink } from "@/components/public/nav-link";
import { getTranslations } from "next-intl/server";
import { ui } from "@/components/admin/ui";
import { listLeadersForAdmin } from "@/server/services/leaders";
import { requirePermission } from "@/server/session";
import { LeaderForm } from "../leader-form";

export default async function NewLeaderPage() {
  await requirePermission("site.edit");
  const [t, leaders] = await Promise.all([getTranslations("Admin.leadership"), listLeadersForAdmin()]);
  return (
    <div className="space-y-6">
      <p>
        <NavLink href="/admin/leadership">{t("back")}</NavLink>
      </p>
      <h1 className={ui.h1}>{t("newTitle")}</h1>
      <LeaderForm leader={null} nextSortOrder={Math.max(-1, ...leaders.map((l) => l.sortOrder)) + 1} />
    </div>
  );
}
