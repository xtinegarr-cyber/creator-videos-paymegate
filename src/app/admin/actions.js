"use server";

import { revalidatePath } from "next/cache";
import { deleteCreator, deleteMedia, getCreatorById, getMediaWithCreator, listMedia, setCreatorTier, setMediaTitle, setCreatorTags } from "@/lib/creators";
import { cleanTitle, endOfDay, mediaPath } from "@/lib/format";
import { createUser, deleteMember, findUserById } from "@/lib/members";
import { validatePassword, validateUsername } from "@/lib/passwords";
import { requireAdmin } from "@/lib/session";
import { deleteFiles } from "@/lib/storage";
import { notifyIndexNow } from "@/lib/indexnow";

function idFrom(formData, field) {
  const id = Number(formData.get(field));
  if (!Number.isInteger(id) || id <= 0) throw new Error(`Missing ${field}.`);
  return id;
}

export async function setTierAction(formData) {
  await requireAdmin();
  const tier = formData.get("tier") === "vip" ? "vip" : "free";
  const id = idFrom(formData, "creatorId");
  await setCreatorTier(id, tier);
  revalidatePath("/", "layout");
  const creator = await getCreatorById(id);
  if (creator) notifyIndexNow(["/", `/${creator.slug}`]);
}

export async function setCreatorTagsAction(formData) {
  await requireAdmin();
  const id = idFrom(formData, "creatorId");
  const tags = String(formData.get("tags") || "");
  await setCreatorTags(id, tags);
  revalidatePath("/", "layout");
  const creator = await getCreatorById(id);
  if (creator) notifyIndexNow(["/", `/${creator.slug}`]);
}

export async function deleteCreatorAction(formData) {
  await requireAdmin();
  const id = idFrom(formData, "creatorId");
  const creator = await getCreatorById(id);
  const pages = creator ? (await listMedia(id)).map((m) => mediaPath(creator.slug, m)) : [];
  const keys = await deleteCreator(id);
  await deleteFiles(keys);
  revalidatePath("/", "layout");
  if (creator) notifyIndexNow(["/", `/${creator.slug}`, ...pages]);
}

export async function deleteMediaAction(formData) {
  await requireAdmin();
  const removed = await deleteMedia(idFrom(formData, "mediaId"));
  if (removed) {
    await deleteFiles(removed.keys);
    revalidatePath(`/${removed.slug}`);
    notifyIndexNow([mediaPath(removed.slug, removed.media), `/${removed.slug}`]);
  }
}

export async function createMemberAction(_prev, formData) {
  await requireAdmin();
  const username = String(formData.get("username") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const until = String(formData.get("vipUntil") || "");

  const invalid = validateUsername(username) || validatePassword(password);
  if (invalid) return { error: invalid, ok: null };

  let lifetime = true;
  if (until) {
    const vipUntil = endOfDay(until);
    if (!vipUntil || vipUntil.getTime() < Date.now()) {
      return { error: "Pick an end date in the future, or leave it empty for permanent VIP.", ok: null };
    }
    lifetime = false;
  }

  const user = await createUser({ username, password, lifetime });
  if (!user) return { error: `The username “${username}” is taken.`, ok: null };
  revalidatePath("/admin");
  return { error: null, ok: `Created VIP member “${username}”.` };
}

export async function deleteMemberAction(formData) {
  await requireAdmin();
  const id = idFrom(formData, "userId");
  const member = await findUserById(id);
  if (!member) return;
  await deleteMember(id);
  revalidatePath("/admin");
}

/** Gives a video or photo a title (empty clears it). */
export async function setMediaTitleAction(_prev, formData) {
  await requireAdmin();
  const id = idFrom(formData, "mediaId");
  const title = cleanTitle(formData.get("title"));
  const before = await getMediaWithCreator(id);
  const slug = await setMediaTitle(id, title);
  if (!slug) return { error: "That video was deleted." };
  const path = mediaPath(slug, { id, kind: "video", title });
  revalidatePath(`/${slug}`);
  revalidatePath(path);
  if (before && before.title !== title) notifyIndexNow([path, mediaPath(before.creator_slug, before), `/${slug}`]);
  return { saved: true, title, path };
}
