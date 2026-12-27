"use client";

import { useState, useTransition } from "react";
import { deleteMessage, markMessageRead } from "@/lib/admin-actions";

type Props = { message: { id: number; name: string; email: string; text: string; read: boolean; date: string } };

export function MessageRow({ message: m }: Props) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggle() {
    setOpen(!open);
    if (!open && !m.read) startTransition(() => markMessageRead(m.id));
  }

  return (
    <li className="border-t border-line">
      <button type="button" onClick={toggle} aria-expanded={open} className="flex min-h-[72px] w-full items-center gap-3.5 py-3.5 text-start">
        <span aria-hidden="true" className={`size-2.5 flex-none rounded-full ${m.read ? "" : "bg-accent"}`} />
        <span className="min-w-0 flex-1">
          <span className={`block text-[17px] ${m.read ? "font-medium" : "font-semibold"}`}><bdi>{m.name}</bdi></span>
          {!open && <span dir="auto" className="block truncate text-start text-muted">{m.text}</span>}
        </span>
        <span className="text-[15px] text-muted">{m.read ? "مقروءة" : "جديدة"}</span>
      </button>
      {open && (
        <div className="flex flex-col gap-3.5 px-6 pb-[22px]">
          <p className="text-[15px] text-muted"><bdi>{m.email}</bdi>، {m.date}</p>
          <p dir="auto" className="max-w-[40em] text-[17px] leading-[1.9] whitespace-pre-wrap [overflow-wrap:anywhere]">{m.text}</p>
          <div className="flex flex-wrap gap-2">
            <a href={`mailto:${m.email}`} className="btn min-h-[46px] px-5">الرد بالبريد</a>
            <button type="button" disabled={pending} onClick={() => startTransition(() => deleteMessage(m.id))} className="btn-plain text-bad">حذف الرسالة</button>
          </div>
        </div>
      )}
    </li>
  );
}
