"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteProject, moveProject, setProjectVisible } from "@/lib/admin-actions";
import { Icon } from "../icon";

type Props = { project: { id: number; nameAr: string; imageUrl: string; visible: boolean }; first: boolean; last: boolean };

export function ProjectRow({ project, first, last }: Props) {
  const { id, nameAr, imageUrl, visible } = project;
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();
  const run = (action: () => Promise<void>) => startTransition(action);

  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-3.5 border-t border-line py-[18px]">
      <div className="relative aspect-[16/10] flex-[0_0_112px] overflow-hidden rounded-lg border border-line bg-tint">
        {imageUrl && <Image src={imageUrl} alt="" fill sizes="112px" className="object-cover object-top" />}
      </div>
      <div className="min-w-0 flex-[1_1_200px]">
        <p className="text-lg font-semibold">{nameAr}</p>
        <p className="text-[15px] text-muted">{visible ? "ظاهر في الموقع" : "مخفي عن الزوار"}</p>
      </div>
      {asking ? (
        <div className="flex flex-wrap items-center gap-2">
          <span>حذف المشروع نهائيًا؟</span>
          <button type="button" disabled={pending} onClick={() => run(() => deleteProject(id))} className="btn min-h-11 bg-bad px-4">حذف</button>
          <button type="button" onClick={() => setAsking(false)} className="btn-line px-4">إلغاء</button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" disabled={first || pending} onClick={() => run(() => moveProject(id, -1))} aria-label={`نقل ${nameAr} لأعلى`} className="btn-line w-11 px-0">
            <Icon name="up" size={17} stroke={2} />
          </button>
          <button type="button" disabled={last || pending} onClick={() => run(() => moveProject(id, 1))} aria-label={`نقل ${nameAr} لأسفل`} className="btn-line w-11 px-0">
            <Icon name="down" size={17} stroke={2} />
          </button>
          <button type="button" disabled={pending} onClick={() => run(() => setProjectVisible(id, !visible))} className="btn-line min-w-[72px]">
            {visible ? "إخفاء" : "إظهار"}
          </button>
          <Link href={`/admin/projects/${id}`} className="btn-line">تعديل</Link>
          <button type="button" onClick={() => setAsking(true)} className="btn-plain text-bad">حذف</button>
        </div>
      )}
    </li>
  );
}
