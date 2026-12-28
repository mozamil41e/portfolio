import "server-only";
import { cache } from "react";
import type { Client, Project, ProjectImage, Settings } from "@/generated/prisma/client";
import type { Locale } from "@/i18n/routing";
import { db } from "./db";

export const lines = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);

/** Falls back to the other language when a translation is empty. */
const pick = (locale: Locale, ar: string, en: string) => (locale === "ar" ? ar || en : en || ar);

export const getSettings = cache(() => db().settings.findUniqueOrThrow({ where: { id: 1 } }));

export function localizeSettings(s: Settings, locale: Locale) {
  return {
    headline: pick(locale, s.headlineAr, s.headlineEn),
    phrases: lines(pick(locale, s.phrasesAr, s.phrasesEn)),
    intro: pick(locale, s.introAr, s.introEn),
    bio: lines(pick(locale, s.bioAr, s.bioEn)),
    education: pick(locale, s.educationAr, s.educationEn),
    location: pick(locale, s.locationAr, s.locationEn),
    languages: pick(locale, s.languagesAr, s.languagesEn),
    portraitUrl: s.portraitUrl,
    social: [
      { name: "LinkedIn", icon: "linkedin", url: s.linkedinUrl },
      { name: "Facebook", icon: "facebook", url: s.facebookUrl },
    ].filter((account): account is { name: string; icon: "linkedin" | "facebook"; url: string } => !!account.url),
    cvUrl: s.showCv && s.cvFileId ? `/files/${s.cvFileId}` : null,
  };
}

function localizeProject(p: Project & { images: ProjectImage[]; clients: Client[] }, locale: Locale) {
  return {
    slug: p.slug,
    name: pick(locale, p.nameAr, p.nameEn),
    desc: pick(locale, p.descAr, p.descEn),
    features: lines(pick(locale, p.featuresAr, p.featuresEn)),
    tech: p.tech.split(/[,،]/).map((t) => t.trim()).filter(Boolean),
    url: p.url,
    repoUrl: p.repoUrl,
    imageUrl: p.imageUrl,
    images: p.images.map((image) => image.url),
    clients: p.clients.map((c) => ({
      id: c.id,
      name: pick(locale, c.nameAr, c.nameEn),
      address: pick(locale, c.addressAr, c.addressEn),
      url: c.url,
      logoUrl: c.logoUrl,
    })),
  };
}

export const getProjects = cache(async (locale: Locale) => {
  const rows = await db().project.findMany({
    where: { visible: true },
    include: { images: { orderBy: { id: "asc" } }, clients: { orderBy: { id: "asc" } } },
    orderBy: [{ position: "asc" }, { id: "asc" }],
  });
  return rows.map((row) => localizeProject(row, locale));
});

export async function getSkills(locale: Locale) {
  const rows = await db().skill.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  return SKILL_GROUPS.map((group) => ({
    group,
    items: rows.filter((r) => r.group === group).map((r) => pick(locale, r.nameAr, r.nameEn)),
  })).filter((g) => g.items.length);
}

export const SKILL_GROUPS = ["backend", "databases", "frontend", "tools"] as const;
