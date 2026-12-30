import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { SkipLink } from "@/components/skip-link";

// Headings and large numbers only; fetched at build time and served from our own site.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin");
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <NextIntlClientProvider>
      <div className={`${jakarta.variable} contents`}>
        <SkipLink />
        {children}
      </div>
    </NextIntlClientProvider>
  );
}
