import { NavLink } from "@/components/public/nav-link";
import { getTranslations } from "next-intl/server";
import { can } from "@/server/policy";
import { requireActor } from "@/server/session";
import { signOutAction } from "./actions";
import { AdminMenu, type MenuGroup } from "./admin-menu";

/** The menu entries this role may use, with who is signed in below them. */
export async function AdminNav() {
  const actor = await requireActor();
  const t = await getTranslations("Admin");

  const group = (label: string | null, links: { href: string; label: string; show: boolean }[]): MenuGroup => ({
    label,
    links: links.filter((l) => l.show).map(({ href, label }) => ({ href, label })),
  });
  const groups = [
    group(null, [{ href: "/admin", label: t("nav.dashboard"), show: true }]),
    group(t("nav.groupContent"), [
      { href: "/admin/announcements", label: t("nav.announcements"), show: can(actor, "content.manage") },
      { href: "/admin/events", label: t("nav.events"), show: can(actor, "content.manage") },
      { href: "/admin/media", label: t("nav.media"), show: can(actor, "media.manage") },
      { href: "/admin/resources", label: t("nav.resources"), show: can(actor, "media.manage") },
      { href: "/admin/committees", label: t("nav.committees"), show: can(actor, "content.manage") },
    ]),
    group(t("nav.groupWebsite"), [
      { href: "/admin/content", label: t("nav.content"), show: can(actor, "site.edit") },
      { href: "/admin/home-photos", label: t("nav.homePhotos"), show: can(actor, "site.edit") },
      { href: "/admin/about-photos", label: t("nav.aboutPhotos"), show: can(actor, "site.edit") },
      { href: "/admin/leadership", label: t("nav.leadership"), show: can(actor, "site.edit") },
    ]),
    group(t("nav.groupPeople"), [
      { href: "/admin/register", label: t("nav.register"), show: can(actor, "register.view") },
      { href: "/admin/users", label: t("nav.users"), show: can(actor, "admin.manage") },
      { href: "/admin/audit", label: t("nav.audit"), show: can(actor, "audit.view") },
    ]),
  ].filter((g) => g.links.length > 0);

  const link = "inline-flex min-h-11 items-center font-semibold text-azure-700 no-underline hover:underline";
  return (
    <AdminMenu groups={groups} label={t("nav.label")} menuLabel={t("nav.menu")}>
      <div className="mt-5 border-t border-line px-3 pt-3 lg:mt-2 lg:pt-2">
        <p className="text-sm text-muted">
          <span className="font-semibold text-ink">{actor.name}</span> · {t(`roles.${actor.role}`)}
        </p>
        <div className="flex flex-wrap gap-x-5">
          <NavLink href="/" className={link}>
            {t("nav.viewSite")}
          </NavLink>
          <form action={signOutAction}>
            <button type="submit" className={link}>
              {t("nav.signOut")}
            </button>
          </form>
        </div>
      </div>
    </AdminMenu>
  );
}
