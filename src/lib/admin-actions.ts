"use server";

import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";
import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "./auth";
import { SKILL_GROUPS } from "./content";
import { db } from "./db";
import { UploadError, readImage, readPdf, removeFile, saveFile } from "./files";

export type FormResult = { error?: string; ok?: string } | undefined;

/** Remakes the public pages, and refreshes the dashboard page being used. */
const updateSite = () => revalidatePath("/", "layout");

const text = (max: number) => z.string().trim().max(max).transform((value) => value.replace(/\r\n/g, "\n"));
const link = z.union([z.literal(""), z.url({ protocol: /^https?$/ }).max(500)]);
const id = z.coerce.number().int().positive();

function upload(form: FormData, name: string) {
  const file = form.get(name);
  return file instanceof File && file.size > 0 ? file : null;
}

/** Turns an upload problem into a message for the form; other errors go on. */
async function guardUpload(work: () => Promise<FormResult>): Promise<FormResult> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof UploadError) return { error: error.message };
    throw error;
  }
}

// Projects

const projectSchema = z.object({
  nameAr: text(120).pipe(z.string().min(1)),
  nameEn: text(120),
  descAr: text(1000),
  descEn: text(1000),
  featuresAr: text(5000),
  featuresEn: text(5000),
  url: link,
  repoUrl: link,
  tech: text(500),
});

async function freeSlug(name: string) {
  const base = name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "project";
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (!(await db().project.findUnique({ where: { slug } }))) return slug;
  }
}

export async function saveProject(projectId: number | null, form: FormData): Promise<FormResult> {
  await requireAdmin();
  const parsed = projectSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const field = parsed.error.issues[0].path[0];
    return {
      error:
        field === "nameAr" ? "اكتب اسم المشروع بالعربية."
        : field === "url" || field === "repoUrl" ? "الرابط غير صحيح. يجب أن يبدأ بـ https://"
        : "أحد الحقول أطول من المسموح. اختصر النص ثم احفظ.",
    };
  }
  const result = await guardUpload(async () => {
    const file = upload(form, "image");
    const image = file && (await readImage(file, "screenshot"));
    const data = { ...parsed.data, visible: form.get("visible") === "on" };
    const slug = projectId ? null : await freeSlug(data.nameEn);

    await db().$transaction(async (tx) => {
      const imageUrl = image ? `/files/${await saveFile(tx, image)}` : undefined;
      if (projectId) {
        const old = await tx.project.findUniqueOrThrow({ where: { id: projectId } });
        await tx.project.update({ where: { id: projectId }, data: { ...data, imageUrl } });
        if (imageUrl) await removeFile(tx, old.imageUrl);
      } else {
        const last = await tx.project.aggregate({ _max: { position: true } });
        await tx.project.create({ data: { ...data, slug: slug!, imageUrl: imageUrl ?? "", position: (last._max.position ?? -1) + 1 } });
      }
    });
    return undefined;
  });
  if (result) return result;
  updateSite();
  redirect("/admin/projects?done=saved");
}

export async function moveProject(projectId: number, by: -1 | 1) {
  await requireAdmin();
  await db().$transaction(async (tx) => {
    const ids = (await tx.project.findMany({ select: { id: true }, orderBy: [{ position: "asc" }, { id: "asc" }] })).map((p) => p.id);
    const from = ids.indexOf(projectId);
    const to = from + (by === 1 ? 1 : -1);
    if (from < 0 || to < 0 || to >= ids.length) return;
    [ids[from], ids[to]] = [ids[to], ids[from]];
    for (const [position, rowId] of ids.entries()) await tx.project.update({ where: { id: rowId }, data: { position } });
  });
  updateSite();
}

export async function setProjectVisible(projectId: number, visible: boolean) {
  await requireAdmin();
  await db().project.update({ where: { id: id.parse(projectId) }, data: { visible: visible === true } });
  updateSite();
}

export async function deleteProject(projectId: number) {
  await requireAdmin();
  await db().$transaction(async (tx) => {
    const project = await tx.project.delete({ where: { id: id.parse(projectId) }, include: { images: true, clients: true } });
    const uploads = [project.imageUrl, ...project.images.map((image) => image.url), ...project.clients.map((client) => client.logoUrl)];
    for (const url of uploads) await removeFile(tx, url);
  });
  updateSite();
  redirect("/admin/projects?done=deleted");
}

// Gallery of a project

export async function addProjectImage(projectId: number, form: FormData): Promise<FormResult> {
  await requireAdmin();
  const result = await guardUpload(async () => {
    const file = upload(form, "image");
    if (!file) return { error: "اختر صورة." };
    const image = await readImage(file, "screenshot");
    await db().$transaction(async (tx) => {
      await tx.projectImage.create({ data: { projectId: id.parse(projectId), url: `/files/${await saveFile(tx, image)}` } });
    });
    return undefined;
  });
  if (!result) updateSite();
  return result;
}

export async function deleteProjectImage(imageId: number) {
  await requireAdmin();
  await db().$transaction(async (tx) => {
    const image = await tx.projectImage.delete({ where: { id: id.parse(imageId) } });
    await removeFile(tx, image.url);
  });
  updateSite();
}

// Clients of a project

const clientSchema = z.object({ nameAr: text(120).pipe(z.string().min(1)), nameEn: text(120), addressAr: text(200), addressEn: text(200), url: link });

export async function saveClient(projectId: number, clientId: number | null, form: FormData): Promise<FormResult> {
  await requireAdmin();
  const parsed = clientSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const field = parsed.error.issues[0].path[0];
    return {
      error:
        field === "nameAr" ? "اكتب اسم العميل بالعربية، بما لا يزيد على 120 حرفًا."
        : field === "url" ? "الرابط غير صحيح. يجب أن يبدأ بـ https://"
        : "أحد الحقول أطول من المسموح. اختصر النص ثم احفظ.",
    };
  }
  const result = await guardUpload(async () => {
    const file = upload(form, "logo");
    const logo = file && (await readImage(file, "logo"));
    await db().$transaction(async (tx) => {
      const logoUrl = logo ? `/files/${await saveFile(tx, logo)}` : undefined;
      if (clientId) {
        const old = await tx.client.findUniqueOrThrow({ where: { id: clientId } });
        await tx.client.update({ where: { id: clientId }, data: { ...parsed.data, logoUrl } });
        if (logoUrl) await removeFile(tx, old.logoUrl);
      } else {
        await tx.client.create({ data: { ...parsed.data, projectId: id.parse(projectId), logoUrl: logoUrl ?? "" } });
      }
    });
    return undefined;
  });
  if (!result) updateSite();
  return result;
}

export async function deleteClient(clientId: number) {
  await requireAdmin();
  await db().$transaction(async (tx) => {
    const client = await tx.client.delete({ where: { id: id.parse(clientId) } });
    await removeFile(tx, client.logoUrl);
  });
  updateSite();
}

// About

/** A page on the given site; "https://" may be left out. */
const pageOn = (...hosts: string[]) =>
  z.string().trim()
    .transform((value) => (value && !/^https?:\/\//i.test(value) ? `https://${value}` : value))
    .pipe(link)
    .refine((value) => {
      if (!value) return true;
      const hostname = URL.parse(value)?.hostname ?? "";
      return hosts.some((host) => hostname === host || hostname.endsWith(`.${host}`));
    });

const settingsSchema = z.object({
  headlineAr: text(200).pipe(z.string().min(1)),
  headlineEn: text(200),
  phrasesAr: text(1000),
  phrasesEn: text(1000),
  introAr: text(1000),
  introEn: text(1000),
  bioAr: text(5000),
  bioEn: text(5000),
  educationAr: text(300),
  educationEn: text(300),
  locationAr: text(300),
  locationEn: text(300),
  languagesAr: text(300),
  languagesEn: text(300),
  linkedinUrl: pageOn("linkedin.com", "lnkd.in"),
  facebookUrl: pageOn("facebook.com", "fb.com", "fb.me"),
});

export async function saveAbout(form: FormData): Promise<FormResult> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    const field = parsed.error.issues[0].path[0];
    return {
      error:
        field === "headlineAr" ? "اكتب المسمى بالعربية."
        : field === "linkedinUrl" ? "رابط LinkedIn غير صحيح. انسخ رابط صفحتك من linkedin.com"
        : field === "facebookUrl" ? "رابط Facebook غير صحيح. انسخ رابط صفحتك من facebook.com"
        : "أحد الحقول أطول من المسموح. اختصر النص ثم احفظ.",
    };
  }
  return guardUpload(async () => {
    const file = upload(form, "portrait");
    const portrait = file && (await readImage(file, "portrait"));
    await db().$transaction(async (tx) => {
      const data: Prisma.SettingsUpdateInput = parsed.data;
      if (portrait) {
        const old = await tx.settings.findUniqueOrThrow({ where: { id: 1 } });
        data.portraitUrl = `/files/${await saveFile(tx, portrait)}`;
        await removeFile(tx, old.portraitUrl);
      }
      await tx.settings.update({ where: { id: 1 }, data });
    });
    updateSite();
    return { ok: "حُفظت النبذة. قد يستغرق ظهور التعديل في الموقع دقيقة." };
  });
}

// Skills

const skillSchema = z.object({ group: z.enum(SKILL_GROUPS), nameAr: text(80).pipe(z.string().min(1)), nameEn: text(80) });

export async function addSkill(form: FormData): Promise<FormResult> {
  await requireAdmin();
  const parsed = skillSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "اكتب اسم المهارة، بما لا يزيد على 80 حرفًا." };
  const { group, nameAr } = parsed.data;
  if (await db().skill.findFirst({ where: { group, nameAr } })) return { error: "هذه المهارة موجودة في القائمة." };
  const last = await db().skill.aggregate({ _max: { position: true } });
  await db().skill.create({ data: { ...parsed.data, position: (last._max.position ?? -1) + 1 } });
  updateSite();
}

export async function deleteSkill(skillId: number) {
  await requireAdmin();
  await db().skill.deleteMany({ where: { id: id.parse(skillId) } });
  updateSite();
}

// CV

export async function saveCv(form: FormData): Promise<FormResult> {
  await requireAdmin();
  return guardUpload(async () => {
    const file = upload(form, "cv");
    if (!file) return { error: "اختر ملف PDF." };
    const pdf = await readPdf(file);
    await db().$transaction(async (tx) => {
      const { cvFileId } = await tx.settings.findUniqueOrThrow({ where: { id: 1 } });
      await tx.settings.update({ where: { id: 1 }, data: { cvFileId: await saveFile(tx, pdf) } });
      if (cvFileId) await tx.storedFile.deleteMany({ where: { id: cvFileId } });
    });
    updateSite();
    return { ok: "رُفعت السيرة الذاتية." };
  });
}

export async function deleteCv() {
  await requireAdmin();
  const { cvFileId } = await db().settings.findUniqueOrThrow({ where: { id: 1 } });
  if (cvFileId) await db().storedFile.deleteMany({ where: { id: cvFileId } });
  updateSite();
}

export async function setShowCv(show: boolean) {
  await requireAdmin();
  await db().settings.update({ where: { id: 1 }, data: { showCv: show === true } });
  updateSite();
}

// Messages

export async function markMessageRead(messageId: number) {
  await requireAdmin();
  await db().message.updateMany({ where: { id: id.parse(messageId) }, data: { read: true } });
  refresh();
}

export async function deleteMessage(messageId: number) {
  await requireAdmin();
  await db().message.deleteMany({ where: { id: id.parse(messageId) } });
  refresh();
}
