import { NavLink } from "@/components/public/nav-link";
import { getTranslations } from "next-intl/server";
import { ui } from "@/components/admin/ui";
import { listCommitteesForAdmin } from "@/server/services/committees";
import { requirePermission } from "@/server/session";
import { MaterialForm } from "../material-form";

export default async function NewResourcePage() {
  await requirePermission("media.manage");
  const [t, committees] = await Promise.all([getTranslations("Admin.resources"), listCommitteesForAdmin()]);
  return (
    <div className="space-y-6">
      <p>
        <NavLink href="/admin/resources">{t("back")}</NavLink>
      </p>
      <h1 className={ui.h1}>{t("newTitle")}</h1>
      <p className={ui.muted}>{t("copyright")}</p>
      <MaterialForm material={null} committees={committees} />
    </div>
  );
}
