import type { ReactNode } from "react";
import { ui } from "@/components/admin/ui";

// Parts shared by the sign-in, code, two-step setup and invite forms.

/** A tall input with room for an icon on the left and a soft glow while it is being used. */
export const authInput = `${ui.input} min-h-12 pl-11 focus-visible:shadow-[0_0_0_7px_var(--color-azure-100)]`;

export function FieldIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 fill-none stroke-current stroke-[1.75] text-azure-700 [stroke-linecap:round] [stroke-linejoin:round]"
    >
      {children}
    </svg>
  );
}

/** The form's main button: the arrow moves forward on hover, and a spinner replaces it while waiting. */
export function AuthSubmit({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <button type="submit" disabled={pending} className={`${ui.primary} group min-h-12 w-full gap-2`}>
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={`size-5 shrink-0 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round] ${
          pending ? "motion-safe:animate-spin" : "motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
        }`}
      >
        <path d={pending ? "M12 3a9 9 0 1 0 9 9" : "M5 12h14M13 6l6 6-6 6"} />
      </svg>
    </button>
  );
}
