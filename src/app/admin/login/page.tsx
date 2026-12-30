import { Suspense } from "react";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { AuthCard } from "@/components/admin/auth-card";
import { dayPart } from "@/lib/dates";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const t = await getTranslations("Admin.login");
  return (
    <AuthCard
      title={
        <Suspense fallback={t("title")}>
          <Greeting />
        </Suspense>
      }
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}

/** "Good morning" by Lusaka time, so it is worked out for each visit instead of when the page is built. */
async function Greeting() {
  await connection();
  const t = await getTranslations("Admin.login");
  return t("greeting", { part: dayPart(new Date()) });
}
