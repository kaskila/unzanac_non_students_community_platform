import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { toLocalInput } from "../../src/lib/dates";
import { acceptInvite, alertMessage, enrolTwoFactor, gotoFresh, inviteAdmin, signIn } from "./helpers";

// M2 exit criteria (docs/PLAN.md §11): journeys 1 and 2, plus accessibility on every public page.
// A register officer can manage content and site content. Using one (not an owner) keeps the
// "first owner" bootstrap in admin.spec.ts independent of this file.
const ADMIN = { email: "officer@example.org", name: "Content Officer", password: "officer-password-123" };
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test.describe.configure({ mode: "serial" });

let admin: Page;

test.beforeAll(async ({ browser }) => {
  // Its own client address, so this file's sign-in doesn't use up admin.spec.ts's sign-in rate limit
  // (5 per minute per address, src/server/auth.ts) when both run in parallel.
  admin = await (await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": "198.51.100.20" } })).newPage();
  await acceptInvite(admin, inviteAdmin(ADMIN.email, ADMIN.name, "register_officer"), ADMIN.name, ADMIN.password);
  await signIn(admin, ADMIN.email, ADMIN.password);
  await enrolTwoFactor(admin, ADMIN.password);
  await expect(admin.getByRole("heading", { name: `, ${ADMIN.name}` })).toBeVisible();
});

test.afterAll(async () => {
  await admin.context().close();
});

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(results.violations).toEqual([]);
}

test("journey 1: an admin publishes an announcement and it appears on the home page", async ({ page }) => {
  test.setTimeout(60_000); // a long flow (home page, list page and two announcements); allow for a busy machine
  // Nothing published yet: the home page leaves both sections out.
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Announcements" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "This week" })).toHaveCount(0);

  const adminMenu = admin.getByRole("navigation", { name: "Admin menu" });
  const menuButton = admin.getByRole("button", { name: "Menu", exact: true });
  await menuButton.click();
  await expect(menuButton).toHaveAttribute("aria-expanded", "true");
  await adminMenu.getByRole("link", { name: "Announcements" }).click();
  await expect(admin.getByRole("heading", { level: 1, name: "Announcements" })).toBeVisible();
  // On a phone the menu closes after a choice; opened again, it marks the current page.
  await expect(adminMenu).toBeHidden();
  await menuButton.click();
  await expect(adminMenu.getByRole("link", { name: "Announcements" })).toHaveAttribute("aria-current", "page");
  await expect(adminMenu.getByRole("list", { name: "Website" })).toBeAttached();
  expect(await admin.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await expectNoAxeViolations(admin);
  await menuButton.click();
  await admin.getByRole("link", { name: "New announcement" }).click();
  await expect(admin.getByRole("heading", { level: 1, name: "New announcement" })).toBeVisible();

  // Validation errors are listed at the top and the typed text is kept.
  await admin.getByLabel("Title").fill("Youth day: sports & fellowship");
  await admin.getByRole("button", { name: "Publish" }).click();
  await expect(alertMessage(admin)).toContainText("Text: This is required.");
  await expect(admin.getByLabel("Title")).toHaveValue("Youth day: sports & fellowship");
  await expectNoAxeViolations(admin);

  await admin.getByLabel("Text", { exact: true }).fill("All young people are invited.\n\n- Football at **14:00**\n- Tea afterwards");
  await admin.getByLabel("Category").selectOption("YOUTH");
  await admin.getByRole("button", { name: "Publish" }).click();
  await expect(admin).toHaveURL(/\/admin\/announcements$/);
  await expect(admin.getByRole("listitem").filter({ hasText: "Youth day: sports & fellowship" })).toContainText("Live");

  // A draft must not appear publicly.
  await admin.getByRole("link", { name: "New announcement" }).click();
  await expect(admin.getByRole("heading", { level: 1, name: "New announcement" })).toBeVisible();
  await admin.getByLabel("Title").fill("Draft notice");
  await admin.getByLabel("Text", { exact: true }).fill("Not ready yet.");
  await admin.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(admin).toHaveURL(/\/admin\/announcements$/);

  const section = page.getByRole("region", { name: "Announcements" });
  await gotoFresh(page, "/", () => expect(section).toContainText("Youth day", { timeout: 1000 }));
  await expect(section.getByRole("link", { name: "Youth day: sports & fellowship", exact: true })).toBeVisible();
  await expect(section).not.toContainText("Draft notice");
  await expect(section.getByRole("link", { name: /Share on WhatsApp/ })).toHaveAttribute("href", /^https:\/\/wa\.me\/\?text=/);

  await section.getByRole("link", { name: "Youth day: sports & fellowship", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Youth day: sports & fellowship" })).toBeVisible();
  await expect(page.locator(".prose strong")).toHaveText("14:00");
  await expect(page.getByRole("article").getByText("Youth ·")).toBeVisible();
  await expectNoAxeViolations(page);

  // The list page: a second, pinned announcement comes first in its own section.
  await admin.getByRole("link", { name: "New announcement" }).click();
  await admin.getByLabel("Title").fill("Annual thanksgiving service");
  await admin.getByLabel("Text", { exact: true }).fill("Please come early and bring your family.");
  await admin.getByLabel("Category").selectOption("SERVICES");
  await admin.getByLabel(/^Pin/).check();
  await admin.getByRole("button", { name: "Publish" }).click();
  await expect(admin).toHaveURL(/\/admin\/announcements$/);

  const pinned = page.getByRole("region", { name: "Pinned" });
  await gotoFresh(page, "/announcements", () => expect(pinned).toContainText("Annual thanksgiving service", { timeout: 1000 }));
  const latest = page.getByRole("region", { name: "Latest" });
  await expect(latest).toContainText("Youth day: sports & fellowship");
  await expect(latest).not.toContainText("Annual thanksgiving service");
  await expect(page.getByRole("link", { name: "Join on WhatsApp" })).toHaveAttribute("href", /^https:\/\/chat\.whatsapp\.com\//);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await expectNoAxeViolations(page);

  // The share link works on its own; tapping elsewhere on the card opens the announcement.
  const card = latest.getByRole("listitem").filter({ hasText: "Youth day" });
  const share = card.getByRole("link", { name: /Share on WhatsApp/ });
  await share.click({ trial: true });
  const box = (await card.boundingBox())!;
  await card.click({ position: { x: box.width - 10, y: 10 } });
  await expect(page.getByRole("heading", { level: 1, name: "Youth day: sports & fellowship" })).toBeVisible();
  await expect(page.getByRole("region", { name: "More announcements" })).toContainText("Annual thanksgiving service");

  // The home page shows two, pinned first; with a third there is a button to the rest.
  await gotoFresh(page, "/", () => expect(section.getByRole("listitem")).toHaveCount(2, { timeout: 1000 }));
  await expect(section.getByRole("listitem").first()).toContainText("Pinned · Divine services");
  await expect(section.getByRole("link", { name: "View more announcements" })).toHaveCount(0);
  await admin.getByRole("link", { name: "New announcement" }).click();
  await admin.getByLabel("Title").fill("Church cleaning on Friday");
  await admin.getByLabel("Text", { exact: true }).fill("Bring a cloth and a bucket.");
  // On a slow connection, a second press while saving must not publish it twice.
  await admin.route(/\/admin\/announcements\/new/, async (route) => {
    if (route.request().method() === "POST") await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await admin.getByRole("button", { name: "Publish" }).dblclick();
  const saving = admin.getByRole("button", { name: "Saving…" });
  await expect(saving).toHaveAttribute("aria-disabled", "true");
  await expect(admin.getByRole("button", { name: "Save draft", exact: true })).toHaveAttribute("aria-disabled", "true");
  await expect(admin).toHaveURL(/\/admin\/announcements$/);
  await admin.unroute(/\/admin\/announcements\/new/);
  await expect(admin.getByRole("link", { name: "Church cleaning on Friday" })).toHaveCount(1);
  const more = section.getByRole("link", { name: "View more announcements" });
  await gotoFresh(page, "/", () => expect(more).toBeVisible({ timeout: 1000 }));
  await expect(section.getByRole("listitem")).toHaveCount(2);
  await expect(section).toContainText("Church cleaning on Friday");
  await expect(section).not.toContainText("Youth day");
  await more.click();
  await expect(page.getByRole("heading", { level: 1, name: "Announcements" })).toBeVisible();
});

test("journey 2: a weekly service feeds the next service card, the schedule and the calendar file", async ({ page }) => {
  // Tomorrow at 09:00 Lusaka time, so the first date is always in the future.
  const start = new Date(Date.now() + 86_400_000);
  const day = toLocalInput(start).slice(0, 10);

  await admin.goto("/admin/events/new");
  await admin.getByLabel("Title").fill("Divine service");
  await admin.getByLabel("Starts (first date)").fill(`${day}T09:00`);
  await admin.getByLabel("Ends", { exact: true }).fill(`${day}T08:00`);
  await admin.getByLabel("Repeats").selectOption("weekly");
  await admin.getByLabel("Venue").fill("UNZANAC church");
  await admin.getByLabel("This is a divine service").check();
  await admin.getByLabel("Show in the regular schedule").check();
  await admin.getByRole("button", { name: "Publish" }).click();
  await expect(alertMessage(admin)).toContainText("Ends: The end must be after the start.");

  await admin.getByLabel("Ends", { exact: true }).fill(`${day}T10:30`);
  await admin.getByRole("button", { name: "Publish" }).click();
  await expect(admin).toHaveURL(/\/admin\/events\/[a-z0-9]+$/);
  await expect(admin.getByRole("heading", { name: "Upcoming dates" })).toBeVisible();

  // Cancel the second date with a note.
  const second = admin.getByTestId("event-date").nth(1);
  await second.getByText("Cancel or move").click();
  await second.getByLabel("Note for visitors").fill("Joint service at Lusaka Central");
  await second.getByRole("button", { name: "Cancel this date" }).click();
  await expect(admin.getByTestId("event-date").nth(1)).toContainText("Cancelled");
  await expectNoAxeViolations(admin);

  await page.goto("/");
  const card = page.getByTestId("next-service");
  await expect(card.getByRole("link", { name: "Divine service" })).toBeVisible();
  await expect(card).toContainText("UNZANAC church");
  await expect(card.getByRole("link", { name: "Directions" })).toBeVisible();
  // The only event this week is that service, which already has its card.
  await expect(page.getByRole("heading", { name: "This week" })).toHaveCount(0);
  const weekday = new Intl.DateTimeFormat("en-ZM", { weekday: "long", timeZone: "Africa/Lusaka" }).format(start);
  await expect(page.getByRole("region", { name: "Regular schedule" })).toContainText(`Every ${weekday}`);

  await page.goto("/events");
  await expect(page.getByRole("region", { name: "Divine service" })).toContainText("Next up");
  await expect(page.getByRole("region", { name: "Regular schedule" })).toContainText(`Every ${weekday}`);
  // The first date is "Next up"; of the later weekly dates, only the cancelled one is listed.
  const comingUp = page.getByRole("region", { name: "Coming up" });
  await expect(comingUp.getByRole("listitem")).toHaveCount(1);
  await expect(comingUp).toContainText("Joint service at Lusaka Central");
  await expect(page.getByText("Cancelled").first()).toBeVisible();
  await expectNoAxeViolations(page);

  await page.getByRole("link", { name: "Divine service" }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Divine service" })).toBeVisible();
  await expectNoAxeViolations(page);
  const icsHref = await page.getByRole("link", { name: "Add to calendar" }).getAttribute("href");
  const response = await page.request.get(icsHref!);
  expect(response.headers()["content-type"]).toContain("text/calendar");
  expect(response.headers()["content-disposition"]).toContain("attachment");
  const ics = await response.text();
  expect(ics).toContain("SUMMARY:Divine service");
  expect(ics).toContain("RRULE:FREQ=WEEKLY;INTERVAL=1");
  expect(ics).toContain(`DTSTART;TZID=Africa/Lusaka:${day.replace(/-/g, "")}T090000`);
  expect(ics).toMatch(/EXDATE;TZID=Africa\/Lusaka:\d{8}T090000/);
});

test("site content edits appear on the public site", async ({ page }) => {
  await admin.goto("/admin/content");
  await expect(admin.getByRole("heading", { level: 1, name: "Site content" })).toBeVisible();
  await expectNoAxeViolations(admin);
  const contacts = admin.getByRole("region", { name: "Contacts" });
  await contacts.getByLabel("Role").first().fill("Rector");
  await contacts.getByLabel("Name").first().fill("Pr. Mwila");
  await contacts.getByLabel("Phone").first().fill("0971 234 567");
  await contacts.getByRole("button", { name: "Save" }).click();
  await expect(contacts.getByRole("status")).toHaveText("Saved.");

  const privacy = admin.getByRole("region", { name: "Privacy notice" });
  await privacy.getByLabel("Notice").fill("We collect only what the congregation needs.");
  await privacy.getByRole("button", { name: "Publish new version" }).click();
  await expect(privacy.getByRole("status")).toHaveText("Published.");

  const contactsSection = page.getByRole("region", { name: "Contacts" });
  await gotoFresh(page, "/", () => expect(contactsSection).toContainText("Pr. Mwila", { timeout: 1000 }));
  await expect(contactsSection.getByRole("link", { name: "+260 97 123 4567" })).toHaveAttribute("href", "tel:+260971234567");
  await expect(contactsSection.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", "https://wa.me/260971234567");

  await page.getByRole("link", { name: "Privacy policy" }).click();
  await expect(page.getByText("Version 1, published")).toBeVisible();
  await expect(page.getByText("We collect only what the congregation needs.")).toBeVisible();
});

test("the menu, search box and current-page mark work", async ({ page }) => {
  await page.goto("/committees");
  const menu = page.getByRole("navigation", { name: "Main menu" });
  // 360px: the links sit behind "Menu".
  await menu.getByText("Menu").click();
  await expect(menu.getByRole("link", { name: "Committees" })).toHaveAttribute("aria-current", "page");
  await menu.getByRole("link", { name: "Activities" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Activities" })).toBeVisible();

  await page.getByRole("searchbox", { name: "Search" }).fill("youth day");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/search\?q=youth\+day$/);
  await expect(page.getByRole("status")).toContainText('1 result for "youth day"');
  await expect(page.getByRole("link", { name: "Youth day: sports & fellowship" })).toBeVisible();

  await page.getByRole("link", { name: "Contact" }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Contact" })).toBeVisible();
  await expect(page.getByText("Pr. Mwila").first()).toBeVisible();
});

// 1×1 PNG: enough for the server to detect, resize and convert.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

test("home photos: uploaded, resized, and only the first one downloads with the page", async ({ page }) => {
  await admin.goto("/admin/home-photos");
  await expect(admin.getByRole("heading", { level: 1, name: "Home photos" })).toBeVisible();
  await expectNoAxeViolations(admin);

  // A description is required, and the file must really be a photo.
  await admin.getByLabel("Photo", { exact: true }).setInputFiles({ name: "group.png", mimeType: "image/png", buffer: PNG });
  await admin.getByRole("button", { name: "Upload photo" }).click();
  await expect(alertMessage(admin)).toContainText("Describe the photo first");
  await admin.getByLabel("Description", { exact: true }).first().fill("Not a photo");
  await admin.getByLabel("Photo", { exact: true }).setInputFiles({ name: "fake.png", mimeType: "image/png", buffer: Buffer.from("%PDF-1.4 not an image") });
  await admin.getByRole("button", { name: "Upload photo" }).click();
  await expect(alertMessage(admin)).toContainText("Use a JPG, PNG or WebP photo.");

  for (const alt of ["Members after the youth service", "The choir on Easter Sunday"]) {
    await admin.getByLabel("Description", { exact: true }).first().fill(alt);
    await admin.getByLabel("Photo", { exact: true }).setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: PNG });
    await admin.getByRole("button", { name: "Upload photo" }).click();
    await expect(admin.getByRole("status").filter({ hasText: "Photo added." })).toBeVisible();
  }
  await expect(admin.getByTestId("home-photo")).toHaveCount(2);

  const photoRequests: string[] = [];
  page.on("request", (r) => r.url().includes("/images/hero/") && photoRequests.push(r.url()));
  await gotoFresh(page, "/", () =>
    expect(page.getByRole("img", { name: "Members after the youth service" })).toBeVisible({ timeout: 1000 }),
  );
  await expect(page.getByRole("heading", { level: 1, name: "Welcome to our congregation" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(new Set(photoRequests.map((u) => u.split("/")[5])).size, "only the first photo loads").toBe(1);
  await expectNoAxeViolations(page);

  const response = await page.request.get(photoRequests[0]);
  expect(response.headers()["content-type"]).toMatch(/^image\/(avif|webp)$/);
  expect(response.headers()["cache-control"]).toContain("immutable");

  await page.getByRole("button", { name: "Photo 2 of 2" }).click();
  await expect(page.getByRole("img", { name: "The choir on Easter Sunday" })).toBeAttached();

  // Clean up so other spec files see the home page without photos.
  for (let i = 0; i < 2; i++) {
    await admin.getByRole("button", { name: /^Delete photo/ }).first().click();
    await expect(admin.getByTestId("home-photo")).toHaveCount(1 - i);
  }
});

test("an announcement's optional photo: added to a draft, shown once published, then deleted", async ({ page }) => {
  await admin.goto("/admin/announcements/new");
  await admin.getByLabel("Title").fill("Choir concert photos");
  await admin.getByLabel("Text", { exact: true }).fill("Thank you to everyone who came.");
  await admin.getByRole("button", { name: "Save draft and add a photo" }).click();
  await expect(admin).toHaveURL(/\/admin\/announcements\/[a-z0-9]+#photo$/);
  await admin.getByLabel("Description", { exact: true }).fill("The choir after the concert");
  const poster = await sharp({ create: { width: 300, height: 450, channels: 3, background: "#2f6fa8" } }).png().toBuffer();
  await admin.getByLabel("New photo", { exact: true }).setInputFiles({ name: "poster.png", mimeType: "image/png", buffer: poster });
  await admin.getByRole("button", { name: "Upload photo" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Photo saved." })).toBeVisible();
  await expectNoAxeViolations(admin);
  await admin.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(admin.getByRole("link", { name: "View on the site" })).toBeVisible();

  const photo = page.getByRole("img", { name: "The choir after the concert" });
  await gotoFresh(page, "/announcements", () => expect(photo).toBeAttached({ timeout: 1000 }));
  await expectNoAxeViolations(page);
  await page.getByRole("link", { name: "Choir concert photos", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Choir concert photos" })).toBeVisible();
  const picture = page.getByRole("article").locator('img[alt="The choir after the concert"]');
  await expect(picture).toBeVisible();
  await expect(picture).toHaveJSProperty("complete", true);
  // An upright poster is shown whole: same shape as the upload, in the file and on the page.
  const shape = await picture.evaluate((img: HTMLImageElement) => [img.naturalHeight / img.naturalWidth, img.clientHeight / img.clientWidth]);
  expect(shape[0]).toBeCloseTo(1.5, 1);
  expect(shape[1]).toBeCloseTo(1.5, 1);

  await admin.getByRole("button", { name: "Delete photo" }).click();
  await expect(admin.getByText("No photo. The site shows an icon")).toBeVisible();
  await gotoFresh(page, "/announcements", async () => {
    await expect(page.getByRole("link", { name: "Choir concert photos", exact: true })).toBeVisible({ timeout: 1000 });
    await expect(photo).toHaveCount(0, { timeout: 1000 });
  });
});

test("an event's optional picture: added to a draft, shown whole once published, then deleted", async ({ page }) => {
  const day = toLocalInput(new Date(Date.now() + 40 * 86_400_000)).slice(0, 10);
  await admin.goto("/admin/events/new");
  await admin.getByLabel("Title").fill("Choir festival");
  await admin.getByLabel("Starts (first date)").fill(`${day}T14:00`);
  await admin.getByLabel("Ends", { exact: true }).fill(`${day}T17:00`);
  await admin.getByLabel("Venue").fill("UNZANAC church");
  await admin.getByRole("button", { name: "Save draft and add a picture" }).click();
  await expect(admin).toHaveURL(/\/admin\/events\/[a-z0-9]+#photo$/);
  await admin.getByLabel("What the picture shows", { exact: true }).fill("Poster of the choir festival");
  const poster = await sharp({ create: { width: 300, height: 450, channels: 3, background: "#2f6fa8" } }).png().toBuffer();
  await admin.getByLabel("New picture", { exact: true }).setInputFiles({ name: "poster.png", mimeType: "image/png", buffer: poster });
  await admin.getByRole("button", { name: "Save picture" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Picture saved." })).toBeVisible();
  await expectNoAxeViolations(admin);
  await admin.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(admin.getByRole("link", { name: "View on the site" })).toBeVisible();

  const inList = page.getByRole("listitem").filter({ hasText: "Choir festival" }).getByRole("img", { name: "Poster of the choir festival" });
  await gotoFresh(page, "/events", () => expect(inList).toBeAttached({ timeout: 1000 }));
  await expectNoAxeViolations(page);
  await page.getByRole("link", { name: "Choir festival" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Choir festival" })).toBeVisible();
  await expect(page).toHaveTitle(/Choir festival/);
  const picture = page.getByRole("article").locator('img[alt="Poster of the choir festival"]');
  await picture.or(page.getByRole("article").getByRole("img", { name: "Poster of the choir festival" })).first().scrollIntoViewIfNeeded();
  await expect(picture).toHaveJSProperty("complete", true);
  const shape = await picture.evaluate((img: HTMLImageElement) => [img.naturalHeight / img.naturalWidth, img.clientHeight / img.clientWidth]);
  expect(shape[0]).toBeCloseTo(1.5, 1);
  expect(shape[1]).toBeCloseTo(1.5, 1);
  await expectNoAxeViolations(page);

  await admin.getByRole("button", { name: "Delete picture" }).click();
  await expect(admin.getByText("No picture. The site shows the date only.")).toBeVisible();
  await gotoFresh(page, "/events", async () => {
    await expect(page.getByRole("link", { name: "Choir festival" })).toBeVisible({ timeout: 1000 });
    await expect(page.getByRole("img", { name: "Poster of the choir festival" })).toHaveCount(0, { timeout: 1000 });
  });
});

test("a committee's photo: uploaded in admin, shown on its card and page, then deleted", async ({ page }) => {
  await admin.goto("/admin/committees");
  await admin.getByRole("link", { name: "Catering" }).click();
  await admin.getByRole("button", { name: "Upload photo" }).click();
  await expect(alertMessage(admin)).toContainText("Describe the photo first");
  await admin.getByLabel("Description", { exact: true }).fill("Serving lunch after the service");
  await admin.getByLabel("New photo", { exact: true }).setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: PNG });
  await admin.getByRole("button", { name: "Upload photo" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Photo saved." })).toBeVisible();
  await expectNoAxeViolations(admin);

  const photo = page.getByRole("img", { name: "Serving lunch after the service" });
  await gotoFresh(page, "/committees", () => expect(photo).toBeAttached({ timeout: 1000 }));
  await photo.scrollIntoViewIfNeeded();
  await expect(page.locator('img[alt="Serving lunch after the service"]')).toHaveJSProperty("complete", true);
  await page.getByRole("link", { name: "Catering" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Catering" })).toBeVisible();
  await expect(photo).toBeVisible();

  await admin.getByRole("button", { name: "Delete photo" }).click();
  await expect(admin.getByText("No photo yet.")).toBeVisible();
  await gotoFresh(page, "/committees", () => expect(photo).toHaveCount(0, { timeout: 1000 }));
});

test("About page: story, ministers and youth leaders are added in admin; a portrait can be uploaded and people removed", async ({ page }) => {
  test.setTimeout(60_000);
  // Nobody added yet: the Rector from the home page welcome, and no youth or story section.
  await page.goto("/about");
  const ministers = page.getByRole("region", { name: "Our ministers" });
  await expect(ministers.getByRole("heading", { name: "Shephard Liswaniso" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Youth leadership" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Our story" })).toHaveCount(0);

  const add = async (name: string, role: string, team: string) => {
    await admin.goto("/admin/leadership/new");
    await admin.getByLabel("Name").fill(name);
    await admin.getByLabel("Role").fill(role);
    await admin.getByLabel("Section").selectOption(team);
    await admin.getByRole("button", { name: "Save and add a photo" }).click();
    await expect(admin.getByRole("heading", { level: 1, name })).toBeVisible();
  };
  await add("Shephard Liswaniso", "Rector", "MINISTERS");
  await add("Test Chairperson", "Chairperson", "YOUTH");
  await add("Test Assistant", "Assistant Rector", "MINISTERS");
  await admin.getByLabel("New photo", { exact: true }).setInputFiles({ name: "portrait.png", mimeType: "image/png", buffer: PNG });
  await admin.getByRole("button", { name: "Upload photo" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Photo saved." })).toBeVisible();
  await expectNoAxeViolations(admin);

  await admin.goto("/admin/content");
  const story = admin.getByRole("region", { name: "\"Our story\" on the About page" });
  await story.getByLabel("Year or date").first().fill("2015");
  await story.getByRole("button", { name: "Save" }).click();
  await expect(alertMessage(admin)).toBeVisible(); // a date without its sentence
  await story.getByLabel("What happened (one sentence)").first().fill("A test moment.");
  await story.getByRole("button", { name: "Save" }).click();
  await expect(story.getByRole("status")).toHaveText("Saved.");

  const portrait = page.getByRole("img", { name: "Portrait of Test Assistant" });
  await gotoFresh(page, "/about", async () => {
    await expect(portrait).toBeAttached({ timeout: 1000 });
    await expect(page.getByRole("region", { name: "Our story" })).toContainText("A test moment.", { timeout: 1000 });
  });
  await expect(ministers.getByRole("heading", { level: 3 })).toHaveText(["Shephard Liswaniso", "Test Assistant"]);
  await expect(page.getByRole("region", { name: "Youth leadership" })).toContainText("Test Chairperson");
  await portrait.scrollIntoViewIfNeeded();
  await expect(page.locator('img[alt="Portrait of Test Assistant"]')).toHaveJSProperty("complete", true);
  expect(await page.locator('img[alt="Portrait of Test Assistant"]').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  await expectNoAxeViolations(page);

  await admin.goto("/admin/leadership");
  await admin.getByRole("link", { name: "Test Chairperson" }).click();
  await admin.getByRole("button", { name: "Delete Test Chairperson" }).click();
  await expect(admin).toHaveURL(/\/admin\/leadership$/);
  await gotoFresh(page, "/about", () => expect(page.getByRole("heading", { name: "Youth leadership" })).toHaveCount(0, { timeout: 1000 }));
});

test("every public page is accessible and fits a 360px screen", async ({ page }) => {
  for (const path of [
    "/",
    "/announcements",
    "/events",
    "/committees",
    "/committees/music",
    "/visit",
    "/privacy",
    "/about",
    "/contact",
    "/search?q=youth",
    "/terms",
    "/church-finder",
  ]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
    await expectNoAxeViolations(page);
  }
});
