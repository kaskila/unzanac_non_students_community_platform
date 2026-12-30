"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { authInput, AuthSubmit, FieldIcon } from "@/components/admin/auth-fields";
import { PasswordField } from "@/components/admin/password-field";
import { ui } from "@/components/admin/ui";
import { authClient } from "@/lib/auth-client";

export function LoginForm() {
  const t = useTranslations("Admin.login");
  const router = useRouter();
  const ready = useSearchParams().get("ready") === "1";
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    if (!email.includes("@")) {
      setPending(false);
      setError(t("notEmail"));
      return;
    }
    const { data, error } = await authClient.signIn.email({
      email,
      password: String(form.get("password") ?? ""),
    });
    if (error) {
      setPending(false);
      if (error.status === 429) setError(t("tooMany"));
      else if (error.code === "BANNED_USER") setError(t("blocked"));
      else if (error.code === "INVALID_EMAIL_OR_PASSWORD" || error.status === 401) setError(t("invalid"));
      else setError(t("generic"));
      return;
    }
    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
      router.push("/admin/login/verify");
      return;
    }
    // First sign-in after an invite: no 2FA yet, so the guard sends them to setup.
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <p className="text-center text-muted">{t("intro")}</p>
      {ready && !error && (
        <p role="status" className={ui.success}>
          {t("accountReady")}
        </p>
      )}
      {error && (
        <p role="alert" className={ui.error}>
          {error}
        </p>
      )}
      <div>
        <label htmlFor="email" className={ui.label}>
          {t("email")}
        </label>
        <div className="relative">
          <input id="email" name="email" type="email" autoComplete="username" required className={authInput} />
          <FieldIcon>
            <path d="M3 5.5h18v13H3zM3.5 6l8.5 7 8.5-7" />
          </FieldIcon>
        </div>
      </div>
      <PasswordField name="password" label={t("password")} autoComplete="current-password" />
      <AuthSubmit pending={pending}>{pending ? t("working") : t("submit")}</AuthSubmit>
      <details className="text-center">
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center font-semibold text-azure-700 underline underline-offset-2 [&::-webkit-details-marker]:hidden">
          {t("forgot")}
        </summary>
        <p className="rounded-lg bg-azure-100 p-3 text-left">{t("forgotHelp")}</p>
      </details>
    </form>
  );
}
