"use client";

import { type DragEvent, useRef, useState, useTransition } from "react";
import { type FormResult, deleteCv, saveCv, setShowCv } from "@/lib/admin-actions";
import { CV_LIMIT } from "@/lib/limits";
import { Notice } from "./notice";

export function CvForm({ showCv, file }: { showCv: boolean; file: { id: string; name: string } | null }) {
  const input = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<FormResult>();
  const [over, setOver] = useState(false);
  const [pending, startTransition] = useTransition();

  function send(picked: File | undefined) {
    if (!picked) return;
    if (picked.size > CV_LIMIT.bytes) return setResult({ error: CV_LIMIT.error });
    const form = new FormData();
    form.set("cv", picked);
    setResult(undefined);
    startTransition(async () => {
      try {
        setResult(await saveCv(form));
      } catch {
        setResult({ error: "لم يُرفع الملف. تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى." });
      }
    });
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setOver(false);
    send(event.dataTransfer.files[0]);
  }

  return (
    <>
      <h1 className="title">السيرة الذاتية</h1>
      <Notice result={result} />
      <div
        onDragOver={(event) => { event.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
        className={`flex flex-col items-center gap-2.5 rounded-[14px] border-2 border-dashed px-6 py-10 text-center ${over ? "border-accent" : "border-line"}`}
      >
        <p className="text-lg font-semibold">اسحب ملف PDF إلى هنا</p>
        <p className="mb-2 text-muted">أو اختره من جهازك. يستبدل الملف الجديد الملف الحالي.</p>
        <input ref={input} type="file" accept="application/pdf" aria-label="ملف السيرة الذاتية" className="hidden" onChange={(event) => { send(event.target.files?.[0]); event.target.value = ""; }} />
        <button type="button" disabled={pending} onClick={() => input.current?.click()} className="btn">{pending ? "جارٍ الرفع" : "اختيار ملف"}</button>
      </div>
      {file ? (
        <p className="flex flex-wrap items-center gap-x-4">
          <span>الملف الحالي: <a href={`/files/${file.id}`} className="text-accent underline underline-offset-[5px]"><bdi>{file.name}</bdi></a></span>
          <button type="button" disabled={pending} onClick={() => startTransition(async () => { await deleteCv(); setResult({ ok: "حُذف الملف." }); })} className="btn-plain text-bad">حذف الملف</button>
        </p>
      ) : (
        <p>لا يوجد ملف حتى الآن، لذلك لا يظهر زر التنزيل في الموقع.</p>
      )}
      <p className="text-muted">الملف متاح لكل زائر. ارفع نسخة لا تحتوي على رقم جوالك.</p>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
        <input type="checkbox" checked={showCv} disabled={pending} onChange={(event) => { const show = event.target.checked; startTransition(() => setShowCv(show)); }} className="size-[22px] accent-accent" />
        إظهار زر «تنزيل السيرة الذاتية» في الموقع
      </label>
    </>
  );
}
