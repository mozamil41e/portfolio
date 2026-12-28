"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import type { ProjectImage } from "@/generated/prisma/browser";
import { type FormResult, addProjectImage, deleteProjectImage } from "@/lib/admin-actions";
import { IMAGE_LIMIT } from "@/lib/limits";
import { Icon } from "../icon";
import { Notice } from "./notice";

export function GallerySection({ projectId, images }: { projectId: number; images: ProjectImage[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<FormResult>();
  const [progress, setProgress] = useState("");
  const [pending, startTransition] = useTransition();

  /** One request per picture, because a request has room for only one. */
  function send(files: File[]) {
    if (!files.length) return;
    setResult(undefined);
    startTransition(async () => {
      const refused: string[] = [];
      for (const [i, file] of files.entries()) {
        setProgress(`جارٍ رفع الصورة ${i + 1} من ${files.length}`);
        const form = new FormData();
        form.set("image", file);
        const error =
          file.size > IMAGE_LIMIT.bytes
            ? IMAGE_LIMIT.error
            : await addProjectImage(projectId, form).then((r) => r?.error, () => "لم تُرفع الصورة. تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى.");
        if (error) refused.push(`${file.name}: ${error}`);
      }
      setProgress("");
      setResult(refused.length ? { error: refused.join("\n") } : { ok: files.length > 1 ? "رُفعت الصور." : "رُفعت الصورة." });
    });
  }

  return (
    <section className="flex flex-col gap-4 border-t border-line pt-6">
      <div>
        <h2 className="text-lg font-semibold">معرض الصور</h2>
        <p className="text-muted">صور إضافية تظهر في صفحة المشروع بترتيب رفعها. تُحفظ فور اختيارها.</p>
      </div>
      {images.length > 0 && (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3">
          {images.map((image, i) => (
            <li key={image.id} className="relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-tint">
              <Image src={image.url} alt={`صورة ${i + 1}`} fill sizes="240px" className="object-cover object-top" />
              <button
                type="button"
                disabled={pending}
                onClick={() => { setResult(undefined); startTransition(() => deleteProjectImage(image.id)); }}
                aria-label={`حذف الصورة ${i + 1}`}
                className="absolute end-1.5 top-1.5 grid size-11 place-items-center rounded-lg border border-line bg-card hover:text-bad"
              >
                <Icon name="close" size={14} stroke={2.4} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        ref={input}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        aria-label="صور المعرض"
        className="hidden"
        onChange={(event) => { send([...(event.target.files ?? [])]); event.target.value = ""; }}
      />
      <button type="button" disabled={pending} onClick={() => input.current?.click()} className="btn-line min-h-12 self-start border-muted px-5 font-medium">
        {progress || "إضافة صور"}
      </button>
      <div className="whitespace-pre-line"><Notice result={result} /></div>
    </section>
  );
}
