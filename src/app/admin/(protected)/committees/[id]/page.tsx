import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PhotoUpload } from "@/components/admin/photo-upload";
import { ui } from "@/components/admin/ui";
import { committeePhoto } from "@/lib/committee-photo";
import { getCommitteeForAdmin } from "@/server/services/committees";
import { requirePermission } from "@/server/session";
import { deleteCommitteePhotoAction, finishCommitteePhotoAction, startCommitteePhotoAction } from "../actions";
import { CommitteeForm } from "../committee-form";

export default async function EditCommitteePage({ params }: PageProps<"/admin/committees/[id]">) {
  await requirePermission("content.manage");
  const { id } = await params;
  const [t, committee] = await Promise.all([getTranslations("Admin.committees"), getCommitteeForAdmin(id)]);
  if (!committee) notFound();
  const photo = committeePhoto(committee);
  return (
    <div className="space-y-6">
      <p>
        <Link href="/admin/committees">{t("back")}</Link>
      </p>
      <h1 className={ui.h1}>{committee.name}</h1>
      {committee.isPublic && (
        <p>
          <a href={`/committees/${committee.slug}`}>{t("viewPublic")}</a>
        </p>
      )}
      <CommitteeForm committee={committee} />
      <section aria-labelledby="photo-title" className={`${ui.card} space-y-4`}>
        <h2 id="photo-title" className={ui.h2}>
          {t("photo.title")}
        </h2>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo.src} srcSet={photo.srcSet} sizes="384px" alt={photo.alt} width={480} height={210} className="w-full max-w-sm rounded" />
        ) : (
          <p className={ui.muted}>{t("photo.none")}</p>
        )}
        {committee.photoVersion && (
          <form action={deleteCommitteePhotoAction.bind(null, committee.id)}>
            <button type="submit" className={ui.danger}>
              {t("photo.delete")}
            </button>
          </form>
        )}
        <PhotoUpload
          texts="Admin.committees.photo.upload"
          startAction={startCommitteePhotoAction.bind(null, committee.id)}
          finishAction={finishCommitteePhotoAction}
        />
      </section>
    </div>
  );
}
