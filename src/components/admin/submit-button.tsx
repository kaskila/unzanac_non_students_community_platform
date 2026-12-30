"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { useTranslations } from "next-intl";
import { Spinner } from "@/components/admin/spinner";
import { ui } from "@/components/admin/ui";

/** Which button of an <ActionForm> was pressed, while the form is being saved. */
export const FormBusyContext = createContext<{ pending: boolean; pressed: string | null } | null>(null);

export const buttonKey = (name?: string, value?: string) => `${name ?? ""}=${value ?? ""}`;

/**
 * Submit button for <ActionForm> and for plain server action forms. While the form is being saved,
 * the pressed button shows a spinner with "Saving…" (or `busy`) and no button can be pressed again.
 * It uses aria-disabled rather than disabled, so keyboard and screen reader users keep their place.
 */
export function SubmitButton({
  children,
  name,
  value,
  variant = "primary",
  busy = "saving",
}: {
  children: ReactNode;
  name?: string;
  value?: string;
  variant?: "primary" | "secondary" | "danger";
  busy?: "saving" | "deleting" | "working";
}) {
  const t = useTranslations("Admin.form");
  const form = useContext(FormBusyContext);
  const status = useFormStatus(); // plain forms; <ActionForm> uses the context instead
  const pending = form?.pending || status.pending;
  const pressed = pending && (form ? form.pressed === buttonKey(name, value) : true);
  return (
    <button
      type="submit"
      name={name}
      value={value}
      aria-disabled={pending || undefined}
      onClick={(event) => {
        if (pending) event.preventDefault();
      }}
      className={`${ui[variant]} ${pending ? "cursor-progress" : ""} ${pending && !pressed ? "opacity-60" : ""}`}
    >
      {pressed ? (
        <span className="inline-flex items-center gap-2">
          <Spinner />
          {t(busy)}
        </span>
      ) : (
        children
      )}
    </button>
  );
}
