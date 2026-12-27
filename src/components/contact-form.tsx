"use client";

import { type FormEvent, useState, useTransition } from "react";
import { sendMessage } from "@/lib/contact";
import type { ContactLabels } from "@/lib/contact-labels";

type Status = Awaited<ReturnType<typeof sendMessage>> | "failed" | null;

export function ContactForm({ labels }: { labels: ContactLabels }) {
  const [status, setStatus] = useState<Status>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => setStatus(await sendMessage(data).catch(() => "failed" as const)));
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-3">
        <p className="font-display text-2xl font-semibold">{labels.sentTitle}</p>
        <p className="text-muted">{labels.sentText}</p>
        <button type="button" onClick={() => setStatus(null)} className="min-h-12 rounded-xl border border-muted px-5">
          {labels.again}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-[18px]">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-[18px]">
        <label className="flex flex-col gap-1.5 font-medium">
          {labels.name}
          <input name="name" type="text" required maxLength={120} autoComplete="name" className="field font-normal" />
        </label>
        <label className="flex flex-col gap-1.5 font-medium">
          {labels.email}
          <input name="email" type="email" required maxLength={254} autoComplete="email" dir="ltr" className="field font-normal" />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 font-medium">
        {labels.message}
        <textarea name="text" required maxLength={5000} rows={5} className="field resize-y font-normal" />
      </label>
      {/* Hidden from people; automated senders fill it in. */}
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {status && <p role="alert" className="text-bad">{labels[status]}</p>}
      <button type="submit" disabled={pending} className="min-h-[52px] self-start rounded-xl bg-accent px-8 font-semibold text-on disabled:opacity-60">
        {pending ? labels.sending : labels.send}
      </button>
    </form>
  );
}
