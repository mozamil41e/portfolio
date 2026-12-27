"use client";

import { unstable_rethrow } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import type { FormResult } from "@/lib/admin-actions";

/** Submits without clearing the form, so a refused save keeps what was typed. */
export function useSave(action: (form: FormData) => Promise<FormResult>, onSaved?: (form: HTMLFormElement) => void) {
  const [result, setResult] = useState<FormResult>();
  const [pending, startTransition] = useTransition();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setResult(undefined);
    startTransition(async () => {
      try {
        const next = await action(data);
        setResult(next);
        if (!next?.error) onSaved?.(form);
      } catch (error) {
        unstable_rethrow(error); // a redirect after saving
        setResult({ error: "لم يُحفظ التغيير. تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى." });
      }
    });
  }
  return { result, pending, submit };
}
