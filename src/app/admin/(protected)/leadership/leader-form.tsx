import { getTranslations } from "next-intl/server";
import { ActionForm } from "@/components/admin/action-form";
import { SubmitButton } from "@/components/admin/submit-button";
import { CheckboxField, SelectField, TextArea, TextField } from "@/components/admin/fields";
import { ui } from "@/components/admin/ui";
import type { Leader } from "@/generated/prisma/client";
import { LEADER_TEAMS } from "@/lib/leaders";
import { saveLeaderAction } from "./actions";

export async function LeaderForm({ leader, nextSortOrder = 0 }: { leader: Leader | null; nextSortOrder?: number }) {
  const t = await getTranslations("Admin.leadership");
  return (
    <ActionForm action={saveLeaderAction.bind(null, leader?.id ?? null)} className={ui.form}>
      <TextField name="name" label={t("fields.name")} required maxLength={80} defaultValue={leader?.name} />
      <TextField name="role" label={t("fields.role")} hint={t("fields.roleHint")} required maxLength={60} defaultValue={leader?.role} />
      <SelectField
        name="team"
        label={t("fields.team")}
        options={LEADER_TEAMS.map((value) => ({ value, label: t(`teams.${value}`) }))}
        defaultValue={leader?.team ?? "MINISTERS"}
      />
      <TextField
        name="sortOrder"
        type="number"
        inputMode="numeric"
        label={t("fields.sortOrder")}
        hint={t("fields.sortOrderHint")}
        defaultValue={leader?.sortOrder ?? nextSortOrder}
      />
      <TextArea name="message" label={t("fields.message")} hint={t("fields.messageHint")} rows={3} maxLength={400} defaultValue={leader?.message} />
      <CheckboxField name="isPublic" label={t("fields.isPublic")} hint={t("fields.isPublicHint")} defaultChecked={leader?.isPublic ?? true} />
      <SubmitButton>{leader ? t("save") : t("create")}</SubmitButton>
    </ActionForm>
  );
}
