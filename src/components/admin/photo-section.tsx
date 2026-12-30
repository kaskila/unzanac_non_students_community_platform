import type { ComponentProps } from "react";
import { getTranslations } from "next-intl/server";
import { PhotoUpload } from "@/components/admin/photo-upload";
import { SubmitButton } from "@/components/admin/submit-button";
import { ui } from "@/components/admin/ui";
import type { BannerPhoto } from "@/lib/hero";

type Props = Omit<ComponentProps<typeof PhotoUpload>, "texts"> & {
  texts: "Admin.announcements.photo" | "Admin.committees.photo" | "Admin.events.photo" | "Admin.resources.photo";
  photo: BannerPhoto | null;
  /** Set when there is an uploaded photo to delete (not for built-in ones). */
  deleteAction?: () => Promise<void>;
};

/** Edit pages: the current photo, a delete button and the upload form. */
export async function PhotoSection({ texts, photo, deleteAction, ...upload }: Props) {
  const t = await getTranslations(texts);
  return (
    <section id="photo" aria-labelledby="photo-title" className={`${ui.card} space-y-4`}>
      <h2 id="photo-title" className={ui.h2}>
        {t("title")}
      </h2>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.src} srcSet={photo.srcSet} sizes="384px" alt={photo.alt} width={photo.width} height={photo.height} className="w-full max-w-sm rounded" />
      ) : (
        <p className={ui.muted}>{t("none")}</p>
      )}
      {deleteAction && (
        <form action={deleteAction}>
          <SubmitButton variant="danger" busy="deleting">
            {t("delete")}
          </SubmitButton>
        </form>
      )}
      <PhotoUpload texts={`${texts}.upload`} {...upload} />
    </section>
  );
}
