import { NavLink } from "@/components/public/nav-link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PhotoUpload } from "@/components/admin/photo-upload";
import { SubmitButton } from "@/components/admin/submit-button";
import { ui } from "@/components/admin/ui";
import { heroImageUrl } from "@/lib/hero";
import { getLeaderForAdmin } from "@/server/services/leaders";
import { requirePermission } from "@/server/session";
import { deleteLeaderAction, deleteLeaderPhotoAction, finishLeaderPhotoAction, startLeaderPhotoAction } from "../actions";
import { LeaderForm } from "../leader-form";

export default async function EditLeaderPage({ params }: PageProps<"/admin/leadership/[id]">) {
  await requirePermission("site.edit");
  const { id } = await params;
  const [t, leader] = await Promise.all([getTranslations("Admin.leadership"), getLeaderForAdmin(id)]);
  if (!leader) notFound();
  return (
    <div className="space-y-6">
      <p>
        <NavLink href="/admin/leadership">{t("back")}</NavLink>
      </p>
      <h1 className={ui.h1}>{leader.name}</h1>
      <LeaderForm leader={leader} />

      <section id="photo" aria-labelledby="photo-title" className={`${ui.card} space-y-4`}>
        <h2 id="photo-title" className={ui.h2}>
          {t("photo.title")}
        </h2>
        {leader.photoVersion ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroImageUrl(leader.id, leader.photoVersion, 240)} alt={leader.name} width={240} height={300} className="w-40 rounded" />
            <form action={deleteLeaderPhotoAction.bind(null, leader.id)}>
              <SubmitButton variant="danger" busy="deleting">
                {t("photo.delete")}
              </SubmitButton>
            </form>
          </>
        ) : (
          <p className={ui.muted}>{t("photo.none")}</p>
        )}
        <PhotoUpload
          texts="Admin.leadership.photo.upload"
          withDescription={false}
          startAction={startLeaderPhotoAction.bind(null, leader.id)}
          finishAction={finishLeaderPhotoAction}
        />
      </section>

      <section aria-labelledby="remove-title" className={`${ui.card} space-y-3`}>
        <h2 id="remove-title" className={ui.h2}>
          {t("remove.title")}
        </h2>
        <p className={ui.muted}>{t("remove.intro")}</p>
        <form action={deleteLeaderAction.bind(null, leader.id)}>
          <SubmitButton variant="danger" busy="deleting">
            {t("remove.submit", { name: leader.name })}
          </SubmitButton>
        </form>
      </section>
    </div>
  );
}
