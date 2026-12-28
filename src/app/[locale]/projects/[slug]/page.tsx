import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientCard } from "@/components/client-card";
import { Gallery } from "@/components/gallery";
import { Icon } from "@/components/icon";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ locale: Locale; slug: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = (await getProjects(locale)).find((p) => p.slug === slug);
  if (!project) return {};
  setRequestLocale(locale);
  const t = await getTranslations("site");
  return pageMetadata({
    locale,
    href: `/projects/${slug}`,
    title: `${project.name} | ${t("name")}`,
    description: project.desc,
    image: project.imageUrl || undefined,
  });
}

export default async function ProjectPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [t, projects] = await Promise.all([getTranslations("project"), getProjects(locale)]);
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const links = [
    { href: project.url, label: t("visit") },
    { href: project.repoUrl, label: t("code") },
  ].filter((link) => link.href);

  return (
    <main className="mx-auto max-w-[1160px] px-6 pt-6 pb-[104px]">
      <Link href={getPathname({ locale, href: "/#projects" })} className="inline-flex min-h-11 items-center gap-2.5 text-muted hover:text-accent">
        <Icon name="back" size={18} className="rtl:-scale-x-100" />
        {t("all")}
      </Link>
      <div className="mt-5 mb-9 flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <div className="min-w-0 flex-[1_1_480px]">
          <h1 className="mb-2 font-display text-[clamp(34px,5vw,54px)] leading-[1.35] font-bold">{project.name}</h1>
          <p className="max-w-[34em] text-xl leading-[1.8] text-pretty text-muted">{project.desc}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {links.map((link, i) => (
            <a key={link.href} href={link.href} target="_blank" rel="noopener" className={i ? "cta-outline" : "cta"}>
              {link.label}
              <Icon name="out" size={18} className="rtl:-scale-x-100" />
            </a>
          ))}
        </div>
      </div>
      {project.imageUrl && (
        <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] border border-accent bg-card shadow-[0_0_80px_-24px_var(--glow)]">
          <Image src={project.imageUrl} alt={t("shot", { name: project.name })} fill preload fetchPriority="high" sizes="(max-width: 1160px) 100vw, 1112px" className="object-cover object-top" />
        </div>
      )}
      <div className="mt-12 flex flex-wrap items-start gap-7">
        {project.features.length > 0 && (
          <div className="panel min-w-0 flex-[2_1_460px] p-8">
            <h2 className="mb-3 font-display text-2xl leading-[1.8] font-semibold">{t("what")}</h2>
            <ul>
              {project.features.map((feature) => <li key={feature} className="border-t border-line py-[13px]">{feature}</li>)}
            </ul>
          </div>
        )}
        {project.tech.length > 0 && (
          <div className="panel min-w-0 flex-[1_1_260px] p-8">
            <h2 className="mb-4 font-display text-2xl leading-[1.8] font-semibold">{t("tech")}</h2>
            <ul className="flex flex-wrap gap-2.5">
              {project.tech.map((item) => <li key={item} className="chip">{item}</li>)}
            </ul>
          </div>
        )}
      </div>
      {project.images.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 font-display text-2xl leading-[1.8] font-semibold">{t("gallery")}</h2>
          <Gallery
            images={project.images.map((src, i) => ({ src, alt: t("image", { name: project.name, n: i + 1 }) }))}
            labels={{ close: t("close"), previous: t("previousImage"), next: t("nextImage") }}
          />
        </section>
      )}
      {project.clients.length > 0 && (
        <section className="panel mt-12 p-8">
          <h2 className="mb-4 font-display text-2xl leading-[1.8] font-semibold">{t("clients")}</h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-3.5">
            {project.clients.map((client) => <ClientCard key={client.id} client={client} />)}
          </ul>
        </section>
      )}
      {next !== project && (
        <Link href={getPathname({ locale, href: `/projects/${next.slug}` })} className="mt-14 inline-flex flex-col gap-1 hover:text-accent">
          <span className="text-base text-muted">{t("next")}</span>
          <span className="font-display text-[28px] leading-[1.8] font-semibold">{next.name}</span>
        </Link>
      )}
    </main>
  );
}
