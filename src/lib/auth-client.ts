import { createAuthClient } from "better-auth/react";
import { twoFactorClient } from "better-auth/client/plugins";

// Browser client for the admin sign-in and 2FA screens. Requests go to /api/auth,
// where Better Auth applies rate limits and sets the session cookie.
export const authClient = createAuthClient({
  plugins: [twoFactorClient()],
});

/**
 * Open the dashboard once the session cookie is set. A full page load on purpose: router.replace() with
 * router.refresh() fetched /admin several times over (and the page being left), which could take the
 * dashboard half a minute when a few admins signed in together.
 */
export function openDashboard() {
  window.location.replace("/admin");
}
