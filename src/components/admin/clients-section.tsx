"use client";

import { useState, useTransition } from "react";
import type { Client } from "@/generated/prisma/browser";
import { deleteClient, saveClient } from "@/lib/admin-actions";
import { ImageField } from "./image-field";
import { Notice } from "./notice";
import { useSave } from "./use-save";

export function ClientsSection({ projectId, clients }: { projectId: number; clients: Client[] }) {
  const [open, setOpen] = useState<number | "new" | null>(null);
  const close = () => setOpen(null);
  return (
    <section className="flex flex-col gap-4 border-t border-line pt-6">
      <div>
        <h2 className="text-lg font-semibold">عملاء المشروع</h2>
        <p className="text-muted">من يستخدم النظام أو صُمّم له. يظهرون في صفحة المشروع، ويُحفظ كل عميل وحده.</p>
      </div>
      {clients.length > 0 && (
        <ul className="border-b border-line">
          {clients.map((client) => (
            <li key={client.id} className="border-t border-line py-3.5">
              {open === client.id ? (
                <ClientForm projectId={projectId} client={client} close={close} />
              ) : (
                <div className="flex items-center gap-4">
                  <div className="size-12 flex-none overflow-hidden rounded-lg border border-line bg-tint">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {client.logoUrl && <img src={client.logoUrl} alt="" className="size-full bg-white object-contain p-1" />}
                  </div>
                  <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                    <p className="font-medium">{client.nameAr}</p>
                    {client.addressAr && <p className="text-[15px] text-muted">{client.addressAr}</p>}
                  </div>
                  <button type="button" onClick={() => setOpen(client.id)} aria-label={`تعديل ${client.nameAr}`} className="btn-line">تعديل</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      {open === "new" ? (
        <ClientForm projectId={projectId} client={null} close={close} />
      ) : (
        <button type="button" onClick={() => setOpen("new")} className="btn-line min-h-12 self-start border-muted px-5 font-medium">إضافة عميل</button>
      )}
    </section>
  );
}

function ClientForm({ projectId, client: c, close }: { projectId: number; client: Client | null; close: () => void }) {
  const { result, pending, submit } = useSave((form) => saveClient(projectId, c?.id ?? null, form), close);
  const [removing, startTransition] = useTransition();
  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <ImageField name="logo" src={c?.logoUrl ?? ""} label="اختيار الشعار" alt="شعار العميل" hint="اختياري. بدون شعار يظهر الحرف الأول من الاسم." frame="size-24 [&>img]:bg-white [&>img]:object-contain [&>img]:p-2" />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-5">
        <label className="label">اسم العميل بالعربية<input name="nameAr" type="text" required maxLength={120} defaultValue={c?.nameAr} className="field" /></label>
        <label className="label">اسم العميل بالإنجليزية<input name="nameEn" type="text" dir="ltr" maxLength={120} defaultValue={c?.nameEn} className="field" /></label>
        <label className="label">العنوان بالعربية، اختياري<input name="addressAr" type="text" maxLength={200} placeholder="السعودية - حايل - المحطة" defaultValue={c?.addressAr} className="field" /></label>
        <label className="label">العنوان بالإنجليزية، اختياري<input name="addressEn" type="text" dir="ltr" maxLength={200} placeholder="Saudi Arabia - Hail - Al Mahattah" defaultValue={c?.addressEn} className="field" /></label>
        <label className="label">رابط موقع العميل، اختياري<input name="url" type="url" dir="ltr" maxLength={500} defaultValue={c?.url} className="field" /></label>
      </div>
      <Notice result={result} />
      <div className="flex flex-wrap gap-2.5">
        <button type="submit" disabled={pending || removing} className="btn">{pending ? "جارٍ الحفظ" : "حفظ العميل"}</button>
        <button type="button" onClick={close} className="btn-line min-h-12 px-5">إلغاء</button>
        {c && <button type="button" disabled={pending || removing} onClick={() => startTransition(() => deleteClient(c.id))} className="btn-plain text-bad">حذف العميل</button>}
      </div>
    </form>
  );
}
