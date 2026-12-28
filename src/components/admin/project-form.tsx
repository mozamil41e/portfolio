"use client";

import Link from "next/link";
import type { Project } from "@/generated/prisma/browser";
import { saveProject } from "@/lib/admin-actions";
import { ImageField } from "./image-field";
import { Notice } from "./notice";
import { useSave } from "./use-save";

export function ProjectForm({ project: p }: { project: Project | null }) {
  const { result, pending, submit } = useSave((form) => saveProject(p?.id ?? null, form));
  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <h1 className="title">{p ? "تعديل المشروع" : "مشروع جديد"}</h1>
      <ImageField name="image" src={p?.imageUrl ?? ""} label="اختيار صورة الواجهة" alt="صورة واجهة المشروع" hint="تظهر على بطاقة المشروع. المقاس الأنسب 1440×900." frame="aspect-[16/10] w-[300px] flex-[0_1_300px]" />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-5">
        <label className="label">الاسم بالعربية<input name="nameAr" type="text" required maxLength={120} defaultValue={p?.nameAr} className="field" /></label>
        <label className="label">الاسم بالإنجليزية<input name="nameEn" type="text" dir="ltr" maxLength={120} defaultValue={p?.nameEn} className="field" /></label>
        <label className="label">الوصف بالعربية<textarea name="descAr" rows={3} maxLength={1000} defaultValue={p?.descAr} className="field" /></label>
        <label className="label">الوصف بالإنجليزية<textarea name="descEn" rows={3} dir="ltr" maxLength={1000} defaultValue={p?.descEn} className="field" /></label>
        <label className="label">ماذا يقدّم النظام، كل ميزة في سطر<textarea name="featuresAr" rows={5} maxLength={5000} defaultValue={p?.featuresAr} className="field" /></label>
        <label className="label">المزايا بالإنجليزية، كل ميزة في سطر<textarea name="featuresEn" rows={5} dir="ltr" maxLength={5000} defaultValue={p?.featuresEn} className="field" /></label>
        <label className="label">رابط الموقع<input name="url" type="url" dir="ltr" maxLength={500} defaultValue={p?.url} className="field" /></label>
        <label className="label">رابط الكود على GitHub<input name="repoUrl" type="url" dir="ltr" maxLength={500} defaultValue={p?.repoUrl} className="field" /></label>
      </div>
      <label className="label">التقنيات، وبينها فاصلة<input name="tech" type="text" maxLength={500} defaultValue={p?.tech} className="field" /></label>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
        <input name="visible" type="checkbox" defaultChecked={p?.visible ?? true} className="size-[22px] accent-accent" />
        إظهار المشروع في الموقع
      </label>
      {!p && <p className="text-muted">لإضافة معرض صور وعملاء للمشروع، احفظه أولًا ثم افتحه من «تعديل».</p>}
      <Notice result={result} />
      <div className="flex flex-wrap gap-2.5">
        <button type="submit" disabled={pending} className="btn min-h-[50px] px-7">{pending ? "جارٍ الحفظ" : "حفظ المشروع"}</button>
        <Link href="/admin/projects" className="btn-line min-h-[50px] px-[22px]">إلغاء</Link>
      </div>
    </form>
  );
}
