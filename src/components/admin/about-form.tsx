"use client";

import type { Settings } from "@/generated/prisma/browser";
import { saveAbout } from "@/lib/admin-actions";
import { ImageField } from "./image-field";
import { Notice } from "./notice";
import { useSave } from "./use-save";

const grid = "grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-5";

export function AboutForm({ settings }: { settings: Settings }) {
  const { result, pending, submit } = useSave(saveAbout);

  function pair(key: "headline" | "phrases" | "intro" | "bio" | "education" | "location" | "languages", label: string, max: number, rows = 0) {
    return (["Ar", "En"] as const).map((lang) => {
      const name = `${key}${lang}` as const;
      const shared = {
        name,
        maxLength: max,
        defaultValue: settings[name],
        dir: lang === "En" ? "ltr" : undefined,
        required: name === "headlineAr",
        className: "field",
      };
      return (
        <label key={name} className="label">
          {label} {lang === "Ar" ? "بالعربية" : "بالإنجليزية"}
          {rows ? <textarea rows={rows} {...shared} /> : <input type="text" {...shared} />}
        </label>
      );
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <h1 className="title">نبذة عني</h1>
      <ImageField name="portrait" src={settings.portraitUrl} label="اختيار الصورة الشخصية" alt="صورتك الشخصية" frame="h-[150px] w-[120px]" />
      <div className={grid}>
        {pair("headline", "المسمى", 200)}
        {pair("bio", "النبذة", 5000, 7)}
      </div>
      <p className="text-muted">السطر الأول من النبذة يظهر بخط أكبر، وكل سطر بعده فقرة مستقلة.</p>
      <h2 className="border-t border-line pt-6 text-lg font-semibold">أعلى الصفحة الرئيسية</h2>
      <div className={grid}>
        {pair("intro", "الجملة التعريفية", 1000, 3)}
        {pair("phrases", "العبارات المتحركة، كل عبارة في سطر،", 1000, 3)}
      </div>
      <h2 className="border-t border-line pt-6 text-lg font-semibold">معلومات مختصرة</h2>
      <div className={grid}>
        {pair("education", "التعليم", 300)}
        {pair("location", "الموقع", 300)}
        {pair("languages", "اللغات", 300)}
      </div>
      <h2 className="border-t border-line pt-6 text-lg font-semibold">حسابات التواصل</h2>
      <p className="-mt-4 text-muted">تظهر في قسم التواصل. اترك الحقل فارغًا لإخفاء الحساب.</p>
      <div className={grid}>
        <label className="label">رابط LinkedIn<input name="linkedinUrl" type="text" inputMode="url" dir="ltr" maxLength={490} placeholder="linkedin.com/in/username" defaultValue={settings.linkedinUrl} className="field" /></label>
        <label className="label">رابط Facebook<input name="facebookUrl" type="text" inputMode="url" dir="ltr" maxLength={490} placeholder="facebook.com/username" defaultValue={settings.facebookUrl} className="field" /></label>
      </div>
      <Notice result={result} />
      <button type="submit" disabled={pending} className="btn min-h-[50px] self-start px-7">{pending ? "جارٍ الحفظ" : "حفظ النبذة"}</button>
    </form>
  );
}
