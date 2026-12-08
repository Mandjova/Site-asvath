"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { loadPool } from "@/lib/server/db";
import { authSecret, requireSession } from "@/lib/server/context";
import { verifyCsrf } from "@/lib/server/auth/session";
import { UUID_RE, changeStatus } from "@/lib/server/inbox/service";
import { createStatusStore } from "@/lib/server/pg-stores";

export async function changeStatusAction(formData: FormData): Promise<void> {
  const session = await requireSession("submissions.change_status");
  const secret = authSecret();
  const id = formData.get("id");
  const to = formData.get("to");
  if (!secret || !verifyCsrf(formData.get("csrf"), session.idHash, secret) || typeof id !== "string" || typeof to !== "string") {
    redirect("/acesso-negado");
  }
  if (!UUID_RE.test(id)) redirect("/inbox");
  const result = await changeStatus({ actor: { id: session.user.id, role: session.user.role }, submissionId: id, to }, createStatusStore(await loadPool()));
  revalidatePath(`/inbox/${id}`);
  redirect(`/inbox/${id}${result.ok ? "" : `?erro=${result.reason}`}`);
}
