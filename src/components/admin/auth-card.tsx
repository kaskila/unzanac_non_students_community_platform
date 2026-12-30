import type { ReactNode } from "react";
import { NavLink } from "@/components/public/nav-link";
import { getTranslations } from "next-intl/server";
import { SIGN_IN_PHOTO, signInSrcSet } from "@/lib/hero";

// The photo column is 58% wide on computers; phones and tablets show it as a banner on top.
const PHOTO_SIZES = "(min-width: 1024px) 58vw, 100vw";

/**
 * The frame of the sign-in, code, two-step setup and invite screens: the congregation's photo beside
 * the form on computers, above it on phones. The photo is never cropped at the sides (people stand
 * right up to both edges); on computers it is shown whole and fades into the blue below it.
 */
export async function AuthCard({ title, step, children }: { title: ReactNode; step?: string; children: ReactNode }) {
  const [t, site] = await Promise.all([getTranslations("Admin"), getTranslations("Site")]);
  return (
    <div className="flex flex-1 flex-col bg-paper lg:grid lg:grid-cols-[minmax(0,58fr)_minmax(0,42fr)] lg:bg-white">
      <div className="relative bg-azure-900 lg:sticky lg:top-0 lg:h-dvh lg:overflow-hidden">
        <div className="relative">
          <picture>
            <source type="image/avif" srcSet={signInSrcSet("avif")} sizes={PHOTO_SIZES} />
            <img
              src={`/hero/${SIGN_IN_PHOTO.name}-960.webp`}
              srcSet={signInSrcSet("webp")}
              sizes={PHOTO_SIZES}
              width={SIGN_IN_PHOTO.width}
              height={SIGN_IN_PHOTO.height}
              alt={t("auth.photoAlt")}
              fetchPriority="high"
              className="aspect-[2/1] max-h-72 w-full object-cover object-[50%_12%] lg:aspect-auto lg:h-auto lg:max-h-none"
            />
          </picture>
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden h-3/5 bg-linear-to-t from-azure-900 to-transparent lg:block" />
        </div>
        <div className="absolute inset-x-0 bottom-0 hidden p-10 text-white lg:block xl:p-12">
          <p className="max-w-xl font-heading text-4xl font-bold leading-tight tracking-tight xl:text-5xl">{t("auth.motto")}</p>
          <p className="mt-3 text-lg">{site("tagline")}</p>
        </div>
      </div>

      {/* Behind the form: pale brand blue with waves, after the water in the church emblem. */}
      <main id="main" className="relative -mt-16 flex flex-1 flex-col items-center px-4 pb-6 pt-10 lg:mt-0 lg:justify-center lg:overflow-hidden lg:px-10 lg:pb-10 lg:pt-16">
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 top-16 bg-linear-to-b from-azure-100 to-azure-50 lg:top-0">
          <Waves />
        </div>
        <div className="relative w-full max-w-md">
          <div className="relative rounded-2xl bg-white p-5 pt-12 shadow-xl wrap-anywhere motion-safe:animate-rise sm:p-8 sm:pt-13">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/icon-192.png"
              width={80}
              height={80}
              alt=""
              className="absolute left-1/2 top-0 size-20 -translate-x-1/2 -translate-y-1/2 rounded-2xl shadow-lg ring-4 ring-white"
            />
            <p className="text-center font-heading font-bold text-azure-900">{t("title")}</p>
            {step && <p className="mt-3 text-center text-sm font-semibold text-azure-700">{step}</p>}
            {/* The public site's page titles: brand Azure, allowed here because it is 32px on white. */}
            <h1 className={`text-center font-heading text-[2rem] font-semibold leading-tight tracking-tight text-azure-500 ${step ? "" : "mt-2"}`}>
              {title}
            </h1>
            <div className="mt-3">{children}</div>
          </div>
        </div>
        <p className="relative mt-3">
          <NavLink href="/" className="inline-flex min-h-11 items-center font-semibold text-azure-900">
            ← {t("auth.backToSite")}
          </NavLink>
        </p>
      </main>
    </div>
  );
}

function Waves() {
  return (
    <svg viewBox="0 0 800 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-24 w-full lg:h-32">
      <path className="fill-azure-300/25" d="M0 50c130-45 270-45 400 0s270 45 400 0v70H0z" />
      <path className="fill-azure-300/25" d="M0 80c130 35 270 35 400 0s270-35 400 0v40H0z" />
    </svg>
  );
}
