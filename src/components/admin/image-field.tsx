"use client";

import { useEffect, useRef, useState } from "react";
import { IMAGE_LIMIT } from "@/lib/limits";

/** A picture with a button that picks a new one and previews it before saving. */
export function ImageField({ name, src, label, hint, alt, frame }: { name: string; src: string; label: string; hint?: string; alt: string; frame: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [tooBig, setTooBig] = useState(false);
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);
  const shown = preview || src;

  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className={`overflow-hidden rounded-xl border border-line bg-tint ${frame}`}>
        {/* A local preview address, which next/image cannot load. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {shown && <img src={shown} alt={alt} className="size-full object-cover object-top" />}
      </div>
      <div className="flex flex-[1_1_220px] flex-col items-start gap-2">
        <input
          ref={input}
          name={name}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label={label}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            const refused = !!file && file.size > IMAGE_LIMIT.bytes;
            setTooBig(refused);
            if (refused) {
              event.target.value = "";
              setPreview("");
              return;
            }
            setPreview(file ? URL.createObjectURL(file) : "");
          }}
        />
        <button type="button" onClick={() => input.current?.click()} className="btn-line min-h-[46px] border-muted px-[18px] font-medium">{label}</button>
        {tooBig && <p role="alert" className="text-bad">{IMAGE_LIMIT.error}</p>}
        {hint && <p className="text-[15px] text-muted">{hint}</p>}
      </div>
    </div>
  );
}
