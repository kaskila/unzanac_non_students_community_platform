# Project status

**Updated:** 30 Dec 2026
**Current branch:** `media-page` (from `announcement-full-photos`)

## Done

| Milestone | Branch | State |
|---|---|---|
| M0 Foundation | `m0-foundation` | Pushed. **Not merged to `main` yet**: open a pull request to run CI for the first time |
| M1 Admin access | `m1-admin-access` | Pushed. All checks pass locally (lint, types, 66 unit, 9 E2E). Ready for review and pull request after M0 |
| M2 Content + public site | `m2-content` | Pushed. All checks pass locally (lint, types, 102 unit, 13 E2E incl. journeys 1 and 2). Ready for pull request after M1 |
| M2b Media + resources | `m2b-media` | Pushed. All checks pass locally (lint, types, 111 unit, 18 E2E incl. journeys 7 and 8). R2 not yet tried for real (no account yet) |

### M1 summary
- Better Auth: invite-only email + password, **required TOTP two-step sign-in**, backup codes, 8-hour idle sessions, rate limits (5 sign-ins/min, lockout after 10 wrong codes).
- Roles `owner` / `register_officer` / `editor`; all rules in `src/server/policy.ts` with a full matrix test.
- `/admin/users` (invite, change role, deactivate, reset link, revoke), `/admin/audit`, `/admin/register` placeholder (403 for editors).
- Bootstrap first owner: `npm run admin:invite-owner -- email "Name"`. Sign in with the **full email address**.
- Dates and numbers use Zambian English (`en-ZM`).

### M2 summary
- Admin: **announcements** (draft, publish, schedule, expiry, pin, category, committee, archive, WhatsApp text to copy), **events** (one-off or repeating weekly / fortnightly / monthly by date / monthly by weekday / last weekday, optional last date; cancel or move a single date with a note), **committees** (create, edit, order, hide), **site content** (home welcome, location, visit page, contacts, social links, verse of the week, versioned privacy notice), dashboard with "nothing posted for 7 days" warning.
- Public: home page with next service card, announcements, this week, regular schedule, committees, contacts, verse; `/announcements`, `/events` (list grouped by day), `/events/[slug]` + `/ics`, `/committees`, `/visit`, `/privacy`.
- Public pages are prerendered and cached for 5 minutes (`cacheLife("public")`); admin saves call `updateTag()` so changes appear at once. Reads live in `src/server/public.ts`, writes in `src/server/services/*`.
- Internal public links use `NavLink` (`next/link` with prefetch off) so visitors don't download pages they never open.

### M2b summary
- **Media:** paste a YouTube (video, Short, live, playlist) or Facebook link → draft with title from YouTube oEmbed → categorise, feature (one at a time), publish. Channel uploads are imported as drafts nightly (`/api/cron/daily`, `vercel.json`) or with "Check for new uploads"; needs the channel ID in Site content → Social links.
- **Public:** `/watch` (by category; "titles only" mode), `/watch/[slug]` with tap-to-play `youtube-nocookie.com` player and "Watch in the YouTube app"; Facebook videos are link cards. Home shows the featured video and a "Live now" banner while an event with a livestream link is running.
- **Resources:** create → upload straight to storage with a progress bar → server checks size and real type (first bytes, `file-type`) → publish. Replace keeps the link, versions are listed, downloads are counted. Public `/resources` (by category, search), `/resources/[slug]` ("PDF · 1.2 MB"), `/resources/[slug]/download` (count + 5-minute signed link). Unlisted items are link-only. Owners can delete; files are purged 30 days later by the daily job.
- **Storage drivers** (`src/server/storage`): `r2` for staging/production, `local` (`.storage/` + `/api/dev-storage`) for development and E2E, refused in production unless `ALLOW_LOCAL_STORAGE=1`.

### Landing redesign (from the congregation's mockup)
- Grey page with a white header card (emblem, name, **Church finder** → visit page directions, **Contact** → `/contact`) and an Azure menu bar: Home, Committees, Announcements, Activities (`/events`), Media (`/watch`), About (`/about`), plus a search box (`/search`, across announcements, activities, committees, videos, resources). On phones the menu folds into "Menu".
- Menu text is 19px bold so white on Azure passes WCAG as large text (3.27:1).
- **Home photos** (Admin → Home photos): uploaded with a required description, checked to be JPG/PNG/WebP, resized to 480/960/1440px WebP banners (camera location data removed), served from `/images/hero/…` with year-long caching. The slider loads only the first photo; others load when the visitor swipes or taps an arrow.
- New editable "About us" text under Site content.
- **Welcome section** under the slider (from the congregation's design): the Rector's portrait (built-in, `assets/people/rector.png` → `npm run hero`), "Rector: Shephard Liswaniso", the heading and the framed welcome message; all texts editable under Site content → Home page welcome.
- **Footer** from the design: Azure band with emblem, "New Apostolic Church / UNZA Congregation", YouTube · TikTok · Facebook · WhatsApp icons (shown when a link is set; WhatsApp = the congregation's group link) and Privacy policy · Terms of use (`/terms`, starting text for leadership to review).
- Home page budget, measured like a real phone (360px at 2× density, as Lighthouse does): critical path ~35 KB of 50, first visit ~179 KB (Lighthouse ~189 KB) of 200. Photos are served as AVIF (WebP fallback); the slider's first photo is 16 KB; the Rector's portrait and the video thumbnail load only when scrolled near. The framework's JavaScript (~145 KB) is most of the first visit, so anything new near the top of the home page needs a size check.

### Security updates (28 Dec 2026)
- Next.js 16.4.3 → 16.4.6 and Better Auth 1.7.7 → 1.7.32, plus indirect packages (`vite`, `cross-spawn`, `semver`, lint tools). Stayed on Next.js 16.4 because 16.4.6 has the fixes.
- All checks pass locally: lint, types, 116 unit, 24 E2E, build.
- `npm audit` still lists 4 high warnings from `mysql2` and `effect`, which come in through the Prisma CLI. The site uses PostgreSQL, so the risk looks low. npm's suggested fix is Prisma 8, a major upgrade to do separately.

### Phone usability (28 Dec 2026)
- The phone "Menu" button has its styling back. Its classes now live in `menu-link-class.ts`: plain values exported from a `"use client"` file reach Server Components as an error placeholder, so keep shared constants out of those files.
- The next service card sits directly under the photos, before the welcome section (as in PLAN.md).
- Public pages no longer scroll sideways with text at 200%; the home page heading is smaller on phones.
- Cards that open one page (committees, announcements, activities, resources, search results) are tappable all over: `pub.linkCard` on the card, `pub.cardLink` on its title link.

### Committees page design (28 Dec 2026)
- `/committees` shows a photo card per committee (whole card tappable) and a "Want to join?" panel; each committee's page has the same banner. Without a photo, an Azure panel with an icon is shown. The choir uses the built-in home photo.
- Admin → Committees → (committee) → Photo: upload with a required description, or delete. Checking and resizing are shared with the home photos (`src/server/services/banner.ts`); same sizes, same `/images/hero/…` addresses. Migration `20261228150000_committee_photos`.
- Photos load only when scrolled near (about 25 KB each on a phone).
- Still needed: photos for eight committees, and approved descriptions, meeting times and contacts.

### Announcements page design (28 Dec 2026)
- `/announcements`: "Pinned" and "Latest" sections; each card has an icon for its category, is tappable all over, and keeps its own "Share on WhatsApp" link. A "Stay in touch" panel links to the congregation's WhatsApp group (Site content → Social links; hidden when empty).
- Each announcement's page has the icon, a share button and up to three more announcements.
- Photos are optional: "Save draft and add a photo" on a new announcement, or the Photo section when editing one. Same checks, sizes and storage as committee photos (migration `20261229090000_announcement_photos`). The whole picture is kept, never cropped, so posters can be read (`photoAspect`, migration `20261229170000_announcement_photo_aspect`); photos uploaded before that were cropped and need uploading again. The home page stays text-only to keep its data budget.

### Home page redesign
- Announcements and "This week" appear only when there is something to show. Announcements: two at most (pinned first), with "View more announcements" when there are more.
- "This week" leaves out the date already shown in the next service card. The card and the list share a calendar block (`src/components/public/date-block.tsx`); the card has Directions and Add to calendar buttons.
- Committees: the first two on phones, three on a computer (order set in Admin → Committees), with "View more committees". With no photo they show a small icon beside the name on phones, and a light panel with the icon on wider screens so the row matches.
- Sections use the full page width on a computer, with "View more" beside the heading (below the cards on phones). "Watch and listen" is a dark band: the video with its title, and one "More videos" button. Buttons are soft pills (`pub.pill`, `pub.pillPrimary`), not outlined. On phones the photo slider has tappable dots instead of arrows. "New here?" closes the page, with Plan your visit and Directions.

### About page
- `/about`: photo slider, intro, "Our story" (timeline), "How we run", ministers (the first one large, with an optional greeting), youth leadership, and the closing visit panel. Parts without content are left out.
- Admin → Leadership: people with a name, role, section (ministers or youth), order and portrait (4:5, resized to 240/480/720 px). Names, roles and photos only: no contact details. Until ministers are added, the page shows the Rector from the home page welcome. While nobody in a section has a photo, their cards are short rows with initials.
- Admin → About photos: the slider's own photos (`HeroSlide.place`); the built-in ones show until some are added. The story and "How we run" are under Site content.
- Migration `20261229140000_about_page`.
- Still needed: the congregation's history, "How we run" text, names and roles of ministers and youth leaders, portraits (with their consent; a parent's for anyone under 18).

### Media page design (30 Dec 2026)
- `/watch` (menu: Media): the featured video (or the newest) on a light band, all videos with category buttons, and "Books & downloads" (six newest resources, then "All downloads"). Social links are in the footer only.
- Nine videos show at first, with "Show all". Category, titles-only mode and "Show all" are in the address (`src/lib/watch-view.ts`), so they work without JavaScript and can be shared.
- Each video's page (`/watch/[slug]`): the player first, then a smaller title, soft pill buttons with the YouTube and WhatsApp marks (`social-icon.tsx`, shared with the footer), and up to four more videos (same category first), beside the player on computers and below it on phones.
- Video and book titles on cards are azure-700, regular weight, 17px on phones and 18px on wider screens (azure-500 fails contrast below 24px). Cards show the category. The player's picture is sharper (1280px) on screens of 1024px and wider only.
- Download cards (`material-card.tsx`) are shared with `/resources`.
- **Resource pictures (optional):** Admin → Resources → (resource) → Picture, such as a book cover, with a required description. Shown whole on the cards (home, Media, Resources) and on the resource's page; without one, an icon for the file type. Three small sizes (240/480/720 px), loaded only when scrolled near. Migration `20261230110000_material_photos`.
- The home page's Resources use the same cards, up to three in a row.
- The video list must always read `searchParams`, even with no videos: otherwise a build on an empty database makes `/watch` fully static and the filters stop working.
- **Agreed next:** (2) resources that link to an official site, with a "Bible, catechism & hymns" category; (3) concert pages with a poster, a short highlight and their videos, plus an admin screen. Short clips go on YouTube as Shorts, not on our storage.
- Still needed: which concerts to start with (videos, posters), the hymn books and Bible languages members use, and permission from the district to share the hymn book.

### Activities page design (30 Dec 2026)
- `/events` (menu: Activities): "Next up" on a light band ("Happening now" or "Live now" once it has started), the regular schedule, then "Coming up" by month, a year ahead. A list, not a calendar grid: easier on a small phone.
- A repeating activity is listed once under "Coming up", with its next date, so it does not bury one-off events; cancelled, moved and annotated dates always show (`src/lib/activities.ts`).
- Each activity's page: date, venue and audience on the band with Directions, Add to calendar and Share; then details, committee, next dates and the videos linked to it (Admin → Media). A one-off that is over keeps its page and says so.
- **Pictures (optional):** Admin → Events → (event) → Picture, or "Save draft and add a picture" on a new event; same checks, storage and whole-picture rule as announcements, plus a 240px copy for the list. Shown small under "Coming up", larger on "Next up" and the activity's page. The home page stays without them, to keep its data budget. Migration `20261230120000_event_photos`.
- Directions use the activity's map link, or lead to the church when there is none, so activities elsewhere need one.
- **Agreed next:** (2) a type for each activity, with filter buttons; (3) past activities with their videos, which can also serve as the concert pages planned for Media.
- Still needed: the regular programme (day, time, venue) and the dates of special events.

### Admin layout
- **Loading (30 Dec 2026):** `loading.tsx` shows grey placeholders (`src/components/admin/skeleton.tsx`); a new section with pages of its own needs the same one-line `loading.tsx`. Each dashboard card loads on its own. A tapped menu link shows a spinner, and the phone menu closes when the page arrives.
- Every admin submit button is `SubmitButton` (`submit-button.tsx`): a spinner with "Saving…", "Deleting…" or "Working…", and a second press is ignored (before, pressing Publish twice could create two). Placeholders and spinners stay still when animations are turned off.
- **Speed (30 Dec 2026):** finishing sign-in ran 172 database queries, enough to leave the dashboard on "Loading…" for half a minute when a few admins signed in together on the local test database. Now 33. Keep it that way:
  - `getActor` starts with `await connection()`: with `partialPrefetching`, Next.js renders every page a second time to prepare a copy for the browser, which doubled every admin query.
  - Admin links use `NavLink` (no prefetching), like the public site; never `next/link` directly.
  - After signing in, `openDashboard()` does one full page load instead of `router.replace()` with `router.refresh()`.
- A side menu on computers (grouped, with icons; who is signed in and Sign out stay at the bottom) and a Menu button on phones, replacing the row of tabs that scrolled sideways (`admin-menu.tsx`). Pages sit on the light grey background; forms and lists are white cards (`ui.form`, `ui.card`).
- **Colours follow the public site:** brand Azure behind the admin name and the dashboard welcome (large white text only), `azure-700` buttons, `azure-100` icon tiles, white cards on light grey. Page titles are `azure-700`, because `azure-500` fails contrast on grey.
- **Font:** Plus Jakarta Sans for admin headings and large numbers (27 KB, `next/font`, admin layout only). Public pages still download no fonts.
- **Dashboard** (`src/server/services/dashboard.ts`): next service, four counts, "Needs your attention" (ending soon, quiet, no dates or service, drafts, no Rector, committees without photos), what is on the website, what is coming up, and recent changes (audit log, owners only). New audit actions need a sentence under `Admin.dashboard.activity.actions`.
- **Sign-in screens** (`auth-card.tsx`: sign in, code, two-step setup, invite): the congregation photo beside the form on computers and above it on phones, "Show password" (`password-field.tsx`), and a "Forgot your password?" note that points to an owner. The photo is not cropped at the sides, because people stand up to both edges; `npm run hero` makes its sizes. Behind the form, pale blue waves (`Waves`, SVG) echo the water in the church emblem. The greeting follows Lusaka time.

## Decisions made

- **Byte budget:** critical path ≤ 50 KB, first visit ≤ 200 KB, repeat visit ≤ 20 KB ([ADR 0002](decisions/0002-home-page-budget.md)).
- **Databases:** local PostgreSQL 17 for development (Docker optional), **Neon** for staging and production.
- **"Committee"**, not "group", everywhere (9 committees, PLAN.md §3.4).
- **Brand:** Azure `#5793c9` + White; `azure-700`/`azure-900` for small text (contrast).
- E2E tests use a separate `unzanac_test` database that is reset on every run. Spec files create their own admins with `inviteAdmin()` (test-only, `tests/e2e/invite-admin.ts`) and use their own `x-forwarded-for` address so parallel sign-ins don't share a rate limit.
- **Recurrence without a library:** events support only the RRULE patterns the admin form offers (`src/lib/recurrence.ts`, fully unit-tested), instead of the `rrule` package. Times are calculated in Lusaka wall-clock time (UTC+2, no daylight saving) and `.ics` files use `TZID=Africa/Lusaka`.
- **Limited Markdown without a library:** `src/lib/markdown.ts` escapes all HTML first, then adds bold, italic, lists and safe links only.
- **Phone numbers:** contacts use a small Zambian normaliser (`src/lib/phone.ts`). The register (M3) moves to `libphonenumber-js` as planned.
- **Events have `isService`**: the home page's "Next service" card shows the next date of a published event marked as a divine service.
- Detail pages (`/announcements/[slug]`, …) stream their content inside `<Suspense>` instead of using `generateStaticParams` (Cache Components requires at least one param at build time). Their data is still cached; unknown slugs show the 404 page with `noindex`.

## Next steps

1. Fill in real content from the Phase 0 content pack in Admin → Site content and Events (service times, location, contacts).
2. **R2 setup for staging:** create a private bucket per environment, an API token, and a CORS rule allowing `PUT` from the site's origin; set `R2_*` and `CRON_SECRET` in Vercel (`.env.example`). Then try journey 8 on staging.
3. Pull requests: `m1-admin-access` → `main` (includes M0), then `m2-content` → `main`.
4. Then **M3: register core** on `m3-register` (PLAN.md §11). Needs the existing register file.

## Open items (need someone, not code)

- Accounts for staging: Vercel, Neon (choose the region nearest Zambia), Sentry.
- Official NAC emblem **SVG**, and the district's rules for using the emblem.
- Permanent Facebook page URL (the share link can expire).
- Service times, committee leaders and meeting times, "New here" text (the Phase 0 content pack).
- The existing member register (needed before M3).

## Known issues

- **Stale public page after a save, under concurrent traffic:** if a cached page (e.g. the home page) is being re-rendered at the moment an admin saves, that render can finish after `updateTag()` and keep the old content until the next 5-minute refresh. Seen only when E2E specs load "/" in parallel; tests use `gotoFresh()`. Fix to investigate: a second `revalidateTag` shortly after the save, or a shorter cache life for the home page.

- Security: Next.js upgraded 16.4.0 → **16.4.3** on 24 Oct 2026 (fixes a critical remote-code-execution advisory in `use cache`, plus image-optimisation RCE and a server-action DoS). `npm audit fix` also cleared the Prisma CLI dependency advisories: `npm audit` reports 0 vulnerabilities. Next.js now stops builds when the installed version has a known advisory, so keep it patched (Dependabot is on).
- `experimental.authInterrupts` (for 403 pages) is still experimental in Next.js 16. Recheck on upgrades.
