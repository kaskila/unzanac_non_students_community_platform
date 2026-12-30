import { getTranslations } from "next-intl/server";
import { ActionForm } from "@/components/admin/action-form";
import { SubmitButton } from "@/components/admin/submit-button";
import { CheckboxField, StatusBadge, TextField } from "@/components/admin/fields";
import { PhotoUpload } from "@/components/admin/photo-upload";
import { ui } from "@/components/admin/ui";
import { heroImageUrl } from "@/lib/hero";
import type { SlidePlace } from "@/generated/prisma/enums";
import { listSlidesForAdmin } from "@/server/services/hero";
import { requirePermission } from "@/server/session";
import { deleteSlideAction, finishSlideUploadAction, startSlideUploadAction, updateSlideAction } from "./slide-actions";

/** Admin → Home photos and Admin → About photos: the photos of one page's slider. */
export async function SlidesManager({ place }: { place: SlidePlace }) {
  await requirePermission("site.edit");
  const [t, tp, slides] = await Promise.all([
    getTranslations("Admin.homePhotos"),
    getTranslations(place === "ABOUT" ? "Admin.aboutPhotos" : "Admin.homePhotos"),
    listSlidesForAdmin(place),
  ]);
  const ready = slides.filter((s) => s.version);

  return (
    <div className="space-y-8">
      <h1 className={ui.h1}>{tp("title")}</h1>
      <p className={ui.muted}>{tp("intro")}</p>

      <section aria-labelledby="add-title" className={`${ui.card} space-y-3`}>
        <h2 id="add-title" className={ui.h2}>
          {t("addTitle")}
        </h2>
        <PhotoUpload texts="Admin.homePhotos.upload" startAction={startSlideUploadAction.bind(null, place)} finishAction={finishSlideUploadAction} />
      </section>

      <section aria-labelledby="photos-title" className="space-y-3">
        <h2 id="photos-title" className={ui.h2}>
          {t("listTitle")}
        </h2>
        {ready.length === 0 ? (
          <p className={ui.muted}>{tp("empty")}</p>
        ) : (
          <ul className="space-y-4">
            {ready.map((slide, index) => (
              <li key={slide.id} className={`${ui.card} space-y-3`} data-testid="home-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={heroImageUrl(slide.id, slide.version!, 480)} alt="" width={480} height={210} className="w-full max-w-sm rounded" />
                {!slide.active && <StatusBadge tone="muted">{t("hidden")}</StatusBadge>}
                <ActionForm action={updateSlideAction.bind(null, slide.id)}>
                  <TextField id={`alt-${index}`} name="alt" label={t("alt")} maxLength={200} defaultValue={slide.alt} />
                  <TextField
                    id={`order-${index}`}
                    name="sortOrder"
                    type="number"
                    inputMode="numeric"
                    label={t("order")}
                    hint={t("orderHint")}
                    defaultValue={slide.sortOrder}
                  />
                  <CheckboxField id={`active-${index}`} name="active" label={tp("active")} defaultChecked={slide.active} />
                  <SubmitButton variant="secondary">
                    {t("save")} <span className="sr-only">({slide.alt})</span>
                  </SubmitButton>
                </ActionForm>
                <form action={deleteSlideAction.bind(null, slide.id)}>
                  <SubmitButton variant="danger" busy="deleting">
                    {t("delete")} <span className="sr-only">({slide.alt})</span>
                  </SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
