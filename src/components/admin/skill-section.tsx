"use client";

import { useTransition } from "react";
import type { Skill } from "@/generated/prisma/browser";
import { addSkill, deleteSkill } from "@/lib/admin-actions";
import { Icon } from "../icon";
import { Notice } from "./notice";
import { useSave } from "./use-save";

export function SkillSection({ group, name, skills }: { group: string; name: string; skills: Skill[] }) {
  const [removing, startTransition] = useTransition();
  const { result, pending, submit } = useSave(addSkill, (form) => form.reset());
  return (
    <section className="flex flex-col gap-3.5 border-t border-line pt-[22px]">
      <h2 className="text-lg font-semibold">{name}</h2>
      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <span key={skill.id} className="inline-flex items-center rounded-[10px] bg-tint ps-3.5">
            <bdi>{skill.nameAr}</bdi>
            <button type="button" disabled={removing} onClick={() => startTransition(() => deleteSkill(skill.id))} aria-label={`إزالة ${skill.nameAr}`} className="grid size-11 place-items-center text-muted hover:text-bad">
              <Icon name="close" size={14} stroke={2.4} />
            </button>
          </span>
        ))}
      </div>
      <form onSubmit={submit} className="flex max-w-[620px] flex-wrap gap-2">
        <input type="hidden" name="group" value={group} />
        <input name="nameAr" type="text" required maxLength={80} aria-label={`إضافة مهارة إلى ${name}`} placeholder="مهارة جديدة" className="field flex-[1_1_180px]" />
        <input name="nameEn" type="text" maxLength={80} aria-label="اسمها في النسخة الإنجليزية" placeholder="بالإنجليزية، إن اختلفت" className="field flex-[1_1_180px]" />
        <button type="submit" disabled={pending} className="btn-line min-h-12 border-muted px-5 font-medium">إضافة</button>
      </form>
      <Notice result={result} />
    </section>
  );
}
