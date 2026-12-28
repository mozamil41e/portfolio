import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { CONTACT_LABELS, type ContactLabels } from "@/lib/contact-labels";
import { Icon } from "@/components/icon";
import { TypedRoles } from "@/components/typed-roles";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getProjects, getSettings, getSkills, localizeSettings } from "@/lib/content";
import { pageMetadata, profileJsonLd } from "@/lib/metadata";
import { EMAIL, GITHUB } from "@/lib/site";

type Props = { params: Promise<{ locale: Locale }> };

const WAVES = [
  "M0 190C220 60 430 300 760 150S1180 20 1440 120",
  "M0 203C234 80 420 292 768 162S1168 42 1440 134",
  "M0 216C248 100 410 284 776 174S1156 64 1440 148",
  "M0 229C262 120 400 276 784 186S1144 86 1440 162",
  "M0 242C276 140 390 268 792 198S1132 108 1440 176",
  "M0 255C290 160 380 260 800 210S1120 130 1440 190",
];
const section = "mx-auto max-w-[1160px] px-6 pb-[104px]";
const twoColumns = "grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] gap-7";
const roundLink = "grid size-12 place-items-center rounded-full border border-line bg-card hover:border-accent";
const contactLink = "flex min-h-11 items-center gap-3 self-start font-medium text-accent underline underline-offset-[6px]";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("site");
  const { headline, intro } = localizeSettings(await getSettings(), locale);
  return pageMetadata({ locale, href: "/", title: `${t("name")} | ${headline}`, description: intro });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, settings, projects, skills] = await Promise.all([getTranslations(), getSettings(), getProjects(locale), getSkills(locale)]);
  const s = localizeSettings(settings, locale);
  const [lead, ...rest] = s.bio;
  const labels = Object.fromEntries(CONTACT_LABELS.map((key) => [key, t(`contact.${key}`)])) as ContactLabels;
  const facts = (["education", "location", "languages"] as const).filter((key) => s[key]);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // Escaped, so that text from the dashboard cannot close the tag.
          __html: JSON.stringify(profileJsonLd(locale, { ...s, skills: skills.flatMap((g) => g.items) }, [`https://${GITHUB}`, ...s.social.map((account) => account.url)])).replace(/</g, "\\u003c"),
        }}
      />
      <section className="relative">
        <svg aria-hidden="true" viewBox="0 0 1440 320" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1.3" className="absolute inset-x-0 bottom-0 h-[300px] w-full text-accent">
          {WAVES.map((d, i) => (
            <path key={d} d={d} opacity={0.55 - i * 0.08} />
          ))}
        </svg>
        <div className="relative mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-x-16 gap-y-12 px-6 pt-14 pb-32">
          <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-4">
            <p className="text-[21px] font-medium text-accent">{t("site.hi")}</p>
            <h1 className="font-display text-[clamp(44px,6.2vw,80px)] leading-tight font-bold">
              {t("site.first")} <span className="text-accent">{t("site.last")}</span>
            </h1>
            <TypedRoles roles={[s.headline, ...s.phrases]} />
            <p className="max-w-[31em] text-lg leading-[1.8] text-pretty text-muted">{s.intro}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <a href="#projects" className="cta">{t("site.see")}</a>
              {s.cvUrl && (
                <a href={s.cvUrl} download className="cta-outline">
                  <Icon name="download" />
                  {t("site.cv")}
                </a>
              )}
            </div>
            <div className="mt-2 flex gap-3">
              <a href={`https://${GITHUB}`} aria-label="GitHub" className={roundLink}><Icon name="code" size={20} /></a>
              <a href={`mailto:${EMAIL}`} aria-label={t("contact.email")} className={roundLink}><Icon name="mail" size={20} /></a>
            </div>
          </div>
          <div className="mx-auto flex-none rounded-full bg-accent p-1.5 shadow-[0_0_70px_-6px_var(--glow),0_0_0_14px_var(--ring)] max-[760px]:-order-1">
            <Image src={s.portraitUrl} alt={t("site.name")} width={760} height={760} sizes="(max-width: 558px) 68vw, 380px" preload fetchPriority="high" className="aspect-square h-auto w-[min(380px,68vw)] rounded-full object-cover" />
          </div>
        </div>
      </section>

      {projects.length > 0 && (
        <section id="projects" className={`${section} pt-6`}>
          <h2 className="heading mb-8">{t("site.projects")}</h2>
          <div className={twoColumns}>
            {projects.map((p) => (
              <Link key={p.slug} href={getPathname({ locale, href: `/projects/${p.slug}` })} className="panel flex flex-col overflow-hidden hover:border-accent hover:shadow-[0_0_44px_-14px_var(--glow)]">
                <span className="relative block aspect-video border-b border-line bg-tint">
                  {p.imageUrl && <Image src={p.imageUrl} alt={t("project.shot", { name: p.name })} fill sizes="(max-width: 920px) 100vw, 560px" className="object-cover object-top" />}
                </span>
                <span className="flex flex-col gap-1.5 px-6 pt-[22px] pb-[26px]">
                  <span className="font-display text-[21px] leading-normal font-semibold">{p.name}</span>
                  <span className="text-pretty text-muted">{p.desc}</span>
                  <span dir="ltr" className="self-start text-[15px] font-medium text-accent">{p.tech.join(" · ")}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="about" className={section}>
        <div className="panel flex flex-col gap-5 p-[clamp(28px,5vw,56px)]">
          <h2 className="heading">{t("site.about")}</h2>
          <p className="max-w-[42em] text-xl leading-[1.9] text-pretty">{lead}</p>
          {rest.map((paragraph) => (
            <p key={paragraph} className="max-w-[46em] text-pretty text-muted">{paragraph}</p>
          ))}
          {facts.length > 0 && (
            <dl className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-x-10 gap-y-6 border-t border-line pt-7">
              {facts.map((key) => (
                <div key={key}>
                  <dt className="text-base font-medium text-accent">{t(`about.${key}`)}</dt>
                  <dd>{s[key]}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {skills.length > 0 && (
        <section id="skills" className={section}>
          <h2 className="heading mb-8">{t("site.skills")}</h2>
          <div className={twoColumns}>
            {skills.map(({ group, items }) => (
              <div key={group} className="panel p-7">
                <h3 className="mb-4 text-[19px] font-semibold">{t(`skills.${group}`)}</h3>
                <ul className="flex flex-wrap gap-2.5">
                  {items.map((item) => <li key={item} className="chip">{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="contact" className={section}>
        <div className="panel flex flex-wrap gap-x-[72px] gap-y-10 p-[clamp(28px,5vw,56px)]">
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-3.5">
            <h2 className="heading">{t("contact.title")}</h2>
            <p className="mb-2.5 max-w-[28em] text-pretty text-muted">{t("contact.text")}</p>
            <a href={`mailto:${EMAIL}`} dir="ltr" className={contactLink}><Icon name="mail" size={20} />{EMAIL}</a>
            <a href={`https://${GITHUB}`} dir="ltr" className={contactLink}><Icon name="code" size={20} />{GITHUB}</a>
            {s.social.map(({ name, icon, url }) => (
              <a key={name} href={url} dir="ltr" className={contactLink}><Icon name={icon} size={20} />{name}</a>
            ))}
          </div>
          <div className="min-w-0 flex-[1.2_1_380px]"><ContactForm labels={labels} /></div>
        </div>
      </section>
    </main>
  );
}
