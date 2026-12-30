"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { authInput, AuthSubmit, FieldIcon } from "@/components/admin/auth-fields";
import { PasswordField } from "@/components/admin/password-field";
import { ui } from "@/components/admin/ui";
import { acceptInviteAction, type AcceptState } from "./actions";

export function AcceptForm({ token, defaultName, isReset }: { token: string; defaultName: string; isReset: boolean }) {
  const t = useTranslations("Admin.invite");
  const [state, action, pending] = useActionState<AcceptState, FormData>(acceptInviteAction, {});

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      {state.error && (
        <p role="alert" className={ui.error}>
          {t(`errors.${state.error}`)}
        </p>
      )}
      <div>
        <label htmlFor="name" className={ui.label}>
          {t("name")}
        </label>
        <div className="relative">
          <input id="name" name="name" defaultValue={defaultName} autoComplete="name" required className={authInput} />
          <FieldIcon>
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4.5 3-7 8-7s8 2.5 8 7" />
          </FieldIcon>
        </div>
      </div>
      <PasswordField name="password" label={t("password")} autoComplete="new-password" minLength={12} />
      <PasswordField name="confirm" label={t("confirm")} autoComplete="new-password" />
      <AuthSubmit pending={pending}>{isReset ? t("submitReset") : t("submitInvite")}</AuthSubmit>
    </form>
  );
}
