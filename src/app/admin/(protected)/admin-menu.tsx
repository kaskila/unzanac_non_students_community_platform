"use client";

import { useState, type ReactNode } from "react";
import { useLinkStatus } from "next/link";
import { Spinner } from "@/components/admin/spinner";
import { NavLink } from "@/components/public/nav-link";
import { usePathname } from "next/navigation";
import { ADMIN_ICONS } from "./admin-icons";

export type MenuGroup = { label: string | null; links: { href: string; label: string }[] };

function isCurrent(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * The admin menu, grouped (Content · Website · People), with the signed-in person (`children`) below.
 * On a computer it fills the side column, where only the links scroll on a low screen; on phones the Menu button opens it.
 */
export function AdminMenu({ groups, label, menuLabel, children }: { groups: MenuGroup[]; label: string; menuLabel: string; children: ReactNode }) {
  const pathname = usePathname();
  // Open on this page only, so the menu closes when the next page arrives, not when a link is tapped:
  // until then the link shows a spinner.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="admin-menu"
        onClick={() => setOpenOn(open ? null : pathname)}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg border-2 border-white px-2.5 text-[18.7px] font-bold text-white focus-visible:outline-white lg:hidden"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round]">
          <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
        </svg>
        {menuLabel}
      </button>
      <div id="admin-menu" className={`${open ? "flex" : "hidden"} -mx-4 -mb-2 mt-2 min-w-0 grow basis-full flex-col bg-white px-4 pb-4 lg:m-0 lg:flex lg:min-h-0 lg:flex-1 lg:basis-auto lg:px-3 lg:pb-2`}>
        <nav aria-label={label} className="flex-1 space-y-4 pt-2 lg:min-h-0 lg:space-y-2 lg:overflow-y-auto lg:[scrollbar-width:thin]">
          {groups.map((group, i) => (
            <div key={group.label ?? i}>
              {group.label && (
                <p aria-hidden="true" className="px-3 pb-1 text-[13px] font-bold uppercase tracking-wide text-muted">
                  {group.label}
                </p>
              )}
              <ul aria-label={group.label ?? undefined} className="space-y-0.5">
                {group.links.map((link) => {
                  const current = isCurrent(pathname, link.href);
                  return (
                    <li key={link.href}>
                      <NavLink
                        href={link.href}
                        aria-current={current ? "page" : undefined}
                        onClick={() => link.href === pathname && setOpenOn(null)}
                        className={`flex min-h-11 items-center gap-3 rounded-lg px-3 font-semibold no-underline lg:min-h-8.5 lg:text-[15px] ${
                          current ? "bg-azure-700 text-white" : "text-ink hover:bg-azure-50 hover:text-azure-900"
                        }`}
                      >
                        <LinkIcon href={link.href} current={current} />
                        <span className="min-w-0 [overflow-wrap:anywhere]">{link.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        {children}
      </div>
    </>
  );
}

/** The link's icon, or a spinner from the tap until its page starts to appear. */
function LinkIcon({ href, current }: { href: string; current: boolean }) {
  const { pending } = useLinkStatus();
  const colour = current ? "" : "text-azure-700";
  if (pending) return <Spinner className={colour} />;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`size-5 shrink-0 fill-none stroke-current stroke-[1.75] [stroke-linecap:round] [stroke-linejoin:round] ${colour}`}
    >
      {ADMIN_ICONS[href]}
    </svg>
  );
}
