"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { authInput, FieldIcon } from "@/components/admin/auth-fields";
import { ui } from "@/components/admin/ui";

/** A password box with a button that shows what was typed, for people signing in on a phone. */
export function PasswordField({
  name,
  label,
  autoComplete,
  minLength,
}: {
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
}) {
  const t = useTranslations("Admin.auth");
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label htmlFor={name} className={ui.label}>
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          minLength={minLength}
          required
          className={`${authInput} pr-14`}
        />
        <FieldIcon>
          <path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
        </FieldIcon>
        <button
          type="button"
          aria-label={t("showPassword")}
          aria-pressed={shown}
          aria-controls={name}
          onClick={() => setShown(!shown)}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-md text-azure-700"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-[1.75] [stroke-linecap:round] [stroke-linejoin:round]">
            <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
            <circle cx="12" cy="12" r="3" />
            {shown && <path d="M4 20 20 4" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
