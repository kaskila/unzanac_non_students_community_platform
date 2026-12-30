import { Suspense } from "react";
import { NavLink } from "@/components/public/nav-link";
import { getTranslations } from "next-intl/server";
import { MenuSkeleton } from "@/components/admin/skeleton";
import { AdminNav } from "./admin-nav";

export default async function ProtectedLayout({ children }: LayoutProps<"/admin">) {
  const t = await getTranslations("Admin");
  return (
    <div className="flex flex-1 flex-col bg-paper lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* A side column on computers (stays in view while the page scrolls), a top bar on phones. Same colours as the
          public site: white on brand Azure for the name (large text only: 18.7px bold or more), white behind the links. */}
      <header className="bg-azure-500 lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-line lg:bg-white">
        <div className="flex flex-wrap items-center justify-between gap-x-2 px-4 py-2 lg:h-full lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:p-0">
          <NavLink href="/admin" className="flex min-h-11 items-center gap-2.5 font-heading text-xl font-bold text-white no-underline focus-visible:outline-white lg:bg-azure-500 lg:px-5 lg:py-2 lg:focus-visible:-outline-offset-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/emblem-80.webp" width={36} height={36} alt="" className="rounded ring-1 ring-white" />
            {t("title")}
          </NavLink>
          <Suspense fallback={<MenuSkeleton />}>
            <AdminNav />
          </Suspense>
        </div>
      </header>
      <main id="main" className="min-w-0 flex-1 px-4 py-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl">
          {/* loading.tsx shows placeholders while the page reads the session and its data. */}
          {children}
        </div>
      </main>
    </div>
  );
}
