import type { ReactNode } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { ActionForm } from "@/components/admin/action-form";
import { SubmitButton } from "@/components/admin/submit-button";
import { CheckboxField, TextArea, TextField } from "@/components/admin/fields";
import { ui } from "@/components/admin/ui";
import { formatPhone } from "@/lib/phone";
import { STORY_ROWS, type SiteContentKey } from "@/lib/site-content";
import { latestPrivacyNotice, readSiteContent } from "@/server/services/site-content";
import { requirePermission } from "@/server/session";
import { publishPrivacyAction, saveSiteContentAction } from "./actions";

const CONTACT_ROWS = 6;

export default async function SiteContentPage() {
  await requirePermission("site.edit");
  const [t, format, site, privacy] = await Promise.all([
    getTranslations("Admin.content"),
    getFormatter(),
    readSiteContent(),
    latestPrivacyNotice(),
  ]);

  // One card per site content key, each with its own form.
  const section = (id: SiteContentKey, children: ReactNode) => (
    <section aria-labelledby={`${id}-title`} className={`${ui.card} space-y-3`}>
      <h2 id={`${id}-title`} className={ui.h2}>
        {t(`${id}.title`)}
      </h2>
      <p className={ui.muted}>{t(`${id}.intro`)}</p>
      <ActionForm action={saveSiteContentAction.bind(null, id)}>
        {children}
        <SubmitButton>{t("save")}</SubmitButton>
      </ActionForm>
    </section>
  );

  return (
    <div className="space-y-6">
      <h1 className={ui.h1}>{t("title")}</h1>
      <p className={ui.muted}>{t("intro")}</p>

      {section("hero", <>
        <TextField name="title" label={t("hero.heading")} hint={t("hero.headingHint")} maxLength={80} defaultValue={site.hero.title} />
        <TextField name="messageTitle" label={t("hero.messageTitle")} maxLength={40} defaultValue={site.hero.messageTitle} />
        <TextArea id="field-hero-body" name="body" label={t("hero.body")} hint={t("markdownHint")} rows={8} maxLength={1500} defaultValue={site.hero.body} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="leaderRole" label={t("hero.leaderRole")} maxLength={40} defaultValue={site.hero.leaderRole} />
          <TextField name="leaderName" label={t("hero.leaderName")} maxLength={80} defaultValue={site.hero.leaderName} />
        </div>
      </>)}

      {section("location", <>
        <TextField name="name" label={t("location.name")} maxLength={100} defaultValue={site.location.name} />
        <TextField name="address" label={t("location.address")} hint={t("location.addressHint")} maxLength={200} defaultValue={site.location.address} />
        <TextField name="mapUrl" type="url" inputMode="url" label={t("location.mapUrl")} hint={t("location.mapUrlHint")} defaultValue={site.location.mapUrl} />
        <p className={ui.muted}>{t("location.coordinatesHelp")}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="latitude" inputMode="numeric" label={t("location.latitude")} maxLength={20} defaultValue={site.location.latitude} />
          <TextField name="longitude" inputMode="numeric" label={t("location.longitude")} maxLength={20} defaultValue={site.location.longitude} />
        </div>
      </>)}

      {section("visit", <>
        <TextArea id="field-visit-body" name="body" label={t("visit.body")} hint={t("markdownHint")} rows={10} maxLength={4000} defaultValue={site.visit.body} />
      </>)}

      {section("about", <>
        <TextArea id="field-about-body" name="body" label={t("about.body")} hint={t("markdownHint")} rows={10} maxLength={6000} defaultValue={site.about.body} />
        <TextArea name="howWeRun" label={t("about.howWeRun")} hint={t("about.howWeRunHint")} rows={6} maxLength={3000} defaultValue={site.about.howWeRun} />
      </>)}

      {section("story", <>
        {Array.from({ length: STORY_ROWS }, (_, i) => (
          <fieldset key={i} className="space-y-3 rounded-md border border-line p-3">
            <legend className="px-1 font-semibold">{t("story.row", { n: i + 1 })}</legend>
            <TextField name={`story.${i}.when`} label={t("story.when")} maxLength={20} defaultValue={site.story.items[i]?.when} />
            <TextArea name={`story.${i}.text`} label={t("story.text")} rows={2} maxLength={240} defaultValue={site.story.items[i]?.text} />
          </fieldset>
        ))}
      </>)}

      {section("contacts", <>
        {Array.from({ length: CONTACT_ROWS }, (_, i) => {
          const c = site.contacts.items[i];
          return (
            <fieldset key={i} className="space-y-3 rounded-md border border-line p-3">
              <legend className="px-1 font-semibold">{t("contacts.row", { n: i + 1 })}</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                <TextField name={`contacts.${i}.role`} label={t("contacts.role")} maxLength={60} defaultValue={c?.role} />
                <TextField name={`contacts.${i}.name`} label={t("contacts.name")} maxLength={80} defaultValue={c?.name} />
                <TextField
                  name={`contacts.${i}.phone`}
                  type="tel"
                  inputMode="tel"
                  label={t("contacts.phone")}
                  defaultValue={c ? formatPhone(c.phone) : ""}
                />
              </div>
              <CheckboxField name={`contacts.${i}.whatsapp`} label={t("contacts.whatsapp")} defaultChecked={c?.whatsapp ?? true} />
            </fieldset>
          );
        })}
      </>)}

      {section("social", <>
        <TextField name="youtube" type="url" inputMode="url" label={t("social.youtube")} defaultValue={site.social.youtube} />
        <TextField name="youtubeChannelId" label={t("social.youtubeChannelId")} hint={t("social.youtubeChannelIdHint")} maxLength={30} defaultValue={site.social.youtubeChannelId} />
        <TextField name="facebook" type="url" inputMode="url" label={t("social.facebook")} hint={t("social.facebookHint")} defaultValue={site.social.facebook} />
        <TextField name="whatsappChannel" type="url" inputMode="url" label={t("social.whatsappChannel")} hint={t("social.whatsappHint")} defaultValue={site.social.whatsappChannel} />
        <TextField name="tiktok" type="url" inputMode="url" label={t("social.tiktok")} defaultValue={site.social.tiktok} />
      </>)}

      {section("terms", <>
        <TextArea id="field-terms-body" name="body" label={t("terms.body")} hint={t("markdownHint")} rows={14} maxLength={8000} defaultValue={site.terms.body} />
      </>)}

      {section("verse", <>
        <TextArea name="text" label={t("verse.text")} hint={t("verse.textHint")} rows={3} maxLength={400} defaultValue={site.verse.text} />
        <TextField name="reference" label={t("verse.reference")} maxLength={60} defaultValue={site.verse.reference} />
      </>)}

      <section aria-labelledby="privacy-title" className={`${ui.card} space-y-3`}>
        <h2 id="privacy-title" className={ui.h2}>
          {t("privacy.title")}
        </h2>
        <p className={ui.muted}>
          {privacy
            ? t("privacy.current", {
                version: privacy.version,
                date: format.dateTime(privacy.publishedAt, { dateStyle: "medium" }),
              })
            : t("privacy.none")}
        </p>
        <p className={ui.muted}>{t("privacy.intro")}</p>
        <ActionForm action={publishPrivacyAction} savedMessage={t("privacy.published")}>
          <TextArea id="field-privacy-body" name="body" label={t("privacy.body")} hint={t("markdownHint")} rows={14} maxLength={20000} defaultValue={privacy?.body} />
          <SubmitButton>{t("privacy.publish")}</SubmitButton>
        </ActionForm>
      </section>
    </div>
  );
}
