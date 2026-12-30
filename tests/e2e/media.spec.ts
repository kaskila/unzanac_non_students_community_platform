import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";
import { E2E_BASE_URL } from "./env";
import { acceptInvite, alertMessage, enrolTwoFactor, gotoFresh, inviteAdmin, signIn } from "./helpers";

// M2b exit criteria (docs/PLAN.md §11): journeys 7 (videos) and 8 (resources).
const EDITOR = { email: "media@example.org", name: "Media Editor", password: "media-password-123" };
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const VIDEO_ID = "dQw4w9WgXcQ";

// A tiny but real PDF and PNG: the server decides the type from these bytes, not the name.
const PDF = Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n");
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);

test.describe.configure({ mode: "serial" });

let admin: Page;

test.beforeAll(async ({ browser }) => {
  // Own client address: sign-in rate limits are per address (see content.spec.ts).
  admin = await (await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": "198.51.100.30" } })).newPage();
  await acceptInvite(admin, inviteAdmin(EDITOR.email, EDITOR.name, "editor"), EDITOR.name, EDITOR.password);
  await signIn(admin, EDITOR.email, EDITOR.password);
  await enrolTwoFactor(admin, EDITOR.password);
  await expect(admin.getByRole("heading", { name: `, ${EDITOR.name}` })).toBeVisible();
});

test.afterAll(async () => {
  await admin.context().close();
});

async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  expect(results.violations).toEqual([]);
}

test("journey 7: an editor adds a YouTube video; the Watch page loads no YouTube code until play", async ({ page }) => {
  // Calls YouTube for the title (up to 5 s) and reloads the home page until it is fresh.
  test.setTimeout(60_000);
  await admin.goto("/admin/media");
  await expect(admin.getByRole("heading", { level: 1, name: "Media" })).toBeVisible();
  await admin.getByLabel("Video link").fill("https://example.org/not-a-video");
  await admin.getByRole("button", { name: "Add video" }).click();
  await expect(alertMessage(admin)).toContainText("Paste a YouTube or Facebook video link.");
  await expectNoAxeViolations(admin);

  await admin.getByLabel("Video link").fill(`https://youtu.be/${VIDEO_ID}?si=shared`);
  await admin.getByRole("button", { name: "Add video" }).click();
  await expect(admin).toHaveURL(/\/admin\/media\/[a-z0-9]+$/, { timeout: 15_000 });
  // The title comes from YouTube when it answers; set our own either way.
  await admin.getByLabel("Title").fill("Choir: Abide with me");
  await admin.getByLabel("Category").selectOption("CHOIR_MUSIC");
  await admin.getByLabel("Feature on the home page").check();
  await admin.getByRole("button", { name: "Publish" }).click();
  await expect(admin.getByRole("status")).toHaveText("Saved.");

  // Visitors: record every request to YouTube's domains, and block them (tests run offline-safe).
  const youtubeRequests: string[] = [];
  await page.route(/youtube(-nocookie)?\.com|ytimg\.com|googlevideo\.com/, (route) => {
    youtubeRequests.push(route.request().url());
    return route.abort();
  });

  await page.goto("/watch");
  await expect(page.getByRole("heading", { level: 1, name: "Media" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Choir: Abide with me" })).toContainText("Featured video");
  const list = page.getByRole("region", { name: "Videos", exact: true });
  await expect(list.getByRole("link", { name: "Choir: Abide with me" })).toBeVisible();
  await expectNoAxeViolations(page);

  // Titles only: the list has no pictures. An empty category says so and offers the way back.
  await list.getByRole("link", { name: "Show titles only" }).click();
  await expect(list.getByRole("link", { name: "Show pictures" })).toBeVisible();
  await expect(list.locator("img")).toHaveCount(0);
  await page.goto("/watch?category=TEACHING");
  await expect(list).toContainText("No videos in this category yet.");
  await expectNoAxeViolations(page);
  await list.getByRole("link", { name: "All", exact: true }).click();
  await list.getByRole("link", { name: "Choir: Abide with me" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Choir: Abide with me" })).toBeVisible();
  await expect(page).toHaveTitle(/Choir: Abide with me/); // arrives just after the content
  await expect(page.getByRole("link", { name: "Open in YouTube" })).toHaveAttribute("href", `https://youtu.be/${VIDEO_ID}`);
  await expect(page.getByRole("link", { name: "Share on WhatsApp: Choir: Abide with me" })).toHaveAttribute("href", /^https:\/\/wa\.me\//);
  await expectNoAxeViolations(page);

  // Only the ~15 KB thumbnail may have been requested so far: no player, no YouTube scripts.
  expect(youtubeRequests.filter((url) => !url.includes("i.ytimg.com/vi/"))).toEqual([]);
  await expect(page.locator("iframe")).toHaveCount(0);

  await page.getByRole("button", { name: "Play: Choir: Abide with me" }).click();
  await expect(page.locator("iframe")).toHaveAttribute("src", `https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`);

  // The featured video is on the home page. Other spec files load "/" in parallel, so a render that
  // started before the publish may land just after it; reload until the fresh page is served.
  await gotoFresh(page, "/", () =>
    expect(page.getByRole("region", { name: "Watch and listen" })).toContainText("Choir: Abide with me", { timeout: 1000 }),
  );
});

async function createResource(title: string, options: { unlisted?: boolean } = {}) {
  await admin.goto("/admin/resources/new");
  await expect(admin.getByRole("heading", { level: 1, name: "New resource" })).toBeVisible();
  await admin.getByLabel("Title").fill(title);
  await admin.getByLabel("Category", { exact: true }).selectOption("DIVINE_SERVICE_HYMNS");
  if (options.unlisted) await admin.getByLabel("Visibility").selectOption("UNLISTED");
  await admin.getByRole("button", { name: "Save and continue to upload" }).click();
  await expect(admin.getByRole("heading", { level: 1, name: title })).toBeVisible();
}

async function upload(name: string, mimeType: string, buffer: Buffer) {
  await admin.getByLabel(/Choose a file|Replace the file/).setInputFiles({ name, mimeType, buffer });
  await admin.getByRole("button", { name: /^Upload/ }).click();
}

test("journey 8: an editor uploads a PDF; visitors see type and size and download it", async ({ page }) => {
  await createResource("Hymn sheet October");
  await expectNoAxeViolations(admin);
  await upload("hymns.pdf", "application/pdf", PDF);
  await expect(admin.getByRole("status").filter({ hasText: "Uploaded." })).toBeVisible();
  await expect(admin.getByText("hymns.pdf · PDF · 1 KB")).toBeVisible();
  await admin.getByRole("button", { name: "Publish" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();

  await page.goto("/resources");
  await expect(page.getByRole("link", { name: "Hymn sheet October" })).toBeVisible();
  await expect(page.getByText("PDF · 1 KB ·")).toBeVisible();
  await expectNoAxeViolations(page);

  // The Media page lists it too.
  await gotoFresh(page, "/watch", () =>
    expect(page.getByRole("region", { name: "Books & downloads" })).toContainText("Hymn sheet October", { timeout: 1000 }),
  );
  await expectNoAxeViolations(page);
  await page.goto("/resources");

  await page.getByRole("link", { name: "Hymn sheet October" }).click();
  const download = page.getByRole("link", { name: "Download (PDF · 1 KB)" });
  await expect(download).toBeVisible();
  await expectNoAxeViolations(page);

  const response = await page.request.get(`${E2E_BASE_URL}${await download.getAttribute("href")}`);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-disposition"]).toContain('attachment; filename="hymns.pdf"');
  expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");

  await admin.reload();
  await expect(admin.getByTestId("download-count")).toHaveText("1 download");
});

test("a resource's optional picture: added in admin, shown on its card and page, then deleted", async ({ page }) => {
  await createResource("Book with a cover");
  await expect(admin.getByText("No picture. The site shows an icon")).toBeVisible();
  await upload("book.pdf", "application/pdf", PDF);
  await expect(admin.getByRole("status").filter({ hasText: "Uploaded." })).toBeVisible();

  const file = await sharp({ create: { width: 300, height: 450, channels: 3, background: "#2f6fa8" } }).png().toBuffer();
  await admin.getByLabel("New picture", { exact: true }).setInputFiles({ name: "cover.png", mimeType: "image/png", buffer: file });
  await admin.getByRole("button", { name: "Save picture" }).click();
  await expect(alertMessage(admin)).toContainText("Describe the photo first");
  await admin.getByLabel("What the picture shows", { exact: true }).fill("Cover of the book");
  await admin.getByRole("button", { name: "Save picture" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Picture saved." })).toBeVisible();
  await expectNoAxeViolations(admin);
  await admin.getByRole("button", { name: "Publish" }).click();
  await expect(admin.getByRole("link", { name: "View on the site" })).toBeVisible();

  const picture = page.locator('img[alt="Cover of the book"]');
  for (const path of ["/", "/watch", "/resources"]) {
    await gotoFresh(page, path, () => expect(page.getByRole("img", { name: "Cover of the book" })).toBeAttached({ timeout: 1000 }));
    await page.getByRole("link", { name: "Book with a cover" }).scrollIntoViewIfNeeded();
    await expect(picture).toBeVisible();
  }
  await expectNoAxeViolations(page);
  await page.getByRole("link", { name: "Book with a cover" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Book with a cover" })).toBeVisible();
  await expect(page).toHaveTitle(/Book with a cover/); // arrives just after the content
  // Shown whole: the same upright shape as the upload.
  const cover = page.getByRole("article").locator('img[alt="Cover of the book"]'); // Next.js keeps the list page, hidden
  await expect(cover).toBeVisible();
  await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalHeight / (img.naturalWidth || 1))).toBeCloseTo(1.5, 1);
  await expectNoAxeViolations(page);

  await admin.getByRole("button", { name: "Delete picture" }).click();
  await expect(admin.getByText("No picture. The site shows an icon")).toBeVisible();
  await gotoFresh(page, "/resources", async () => {
    await expect(page.getByRole("link", { name: "Book with a cover" })).toBeVisible({ timeout: 1000 });
    await expect(page.getByRole("img", { name: "Cover of the book" })).toHaveCount(0, { timeout: 1000 });
  });
});

test("an unlisted resource is missing from lists but opens by its link", async ({ page }) => {
  await createResource("Choir roster", { unlisted: true });
  await upload("roster.png", "image/png", PNG);
  await expect(admin.getByRole("status").filter({ hasText: "Uploaded." })).toBeVisible();
  await admin.getByRole("button", { name: "Publish" }).click();
  await expect(admin.getByRole("status").filter({ hasText: "Saved." })).toBeVisible();
  const href = await admin.getByRole("link", { name: "View on the site" }).getAttribute("href");

  await page.goto("/resources");
  await expect(page.getByRole("link", { name: "Hymn sheet October" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Choir roster" })).toHaveCount(0);
  await page.goto(href!);
  await expect(page.getByRole("heading", { level: 1, name: "Choir roster" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Download (PNG · 1 KB)" })).toBeVisible();
});

test("an HTML file is rejected, whatever its name", async () => {
  await createResource("Not a PDF");
  await upload("notes.pdf", "application/pdf", Buffer.from("<!doctype html><script>alert(1)</script>"));
  await expect(alertMessage(admin)).toContainText("This type of file isn't allowed.");
  await expect(admin.getByText("No file uploaded yet.")).toBeVisible();
  await expect(admin.getByRole("button", { name: "Publish" })).toHaveCount(0);
});

test("the daily job requires its secret", async ({ request }) => {
  expect((await request.get("/api/cron/daily")).status()).toBe(401);
  const response = await request.get("/api/cron/daily", { headers: { Authorization: "Bearer e2e-cron-secret" } });
  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ videosImported: "no_channel_id", purged: { materials: 0 } });
});
