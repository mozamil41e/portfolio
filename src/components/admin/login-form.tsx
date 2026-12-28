"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { authClient } from "@/lib/auth-client";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const result = await authClient.signIn
      .email({ email: String(form.get("email")), password: String(form.get("password")) })
      .catch(() => ({ error: { status: 0 } }));
    if (!result.error) return router.replace("/admin/projects");
    setPending(false);
    setError(
      result.error.status === 401 ? "البريد أو كلمة المرور غير صحيحة."
      : result.error.status === 429 ? "محاولات كثيرة. انتظر خمس دقائق ثم حاول مرة أخرى، وإن تكرر ذلك فحاول بعد ساعة."
      : "تعذّر تسجيل الدخول. حاول مرة أخرى.",
    );
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-[380px] flex-col gap-5">
      <div>
        <h1 className="mb-1.5 font-display text-3xl leading-normal font-semibold">لوحة التحكم</h1>
        <p className="text-muted">سجّل الدخول لإدارة موقعك.</p>
      </div>
      <label className="label">
        البريد الإلكتروني
        <input name="email" type="email" required dir="ltr" autoComplete="username" className="field" />
      </label>
      <label className="label">
        كلمة المرور
        <input name="password" type="password" required dir="ltr" autoComplete="current-password" className="field" />
      </label>
      {error && <p role="alert" className="text-bad">{error}</p>}
      <button type="submit" disabled={pending} className="btn min-h-[50px]">{pending ? "جارٍ الدخول" : "تسجيل الدخول"}</button>
      {/* A full page load, because the site and the dashboard have separate layouts. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/" className="flex min-h-11 items-center justify-center text-muted underline underline-offset-[5px]">العودة إلى الموقع</a>
    </form>
  );
}
