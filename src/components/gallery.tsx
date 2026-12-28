"use client";

import Image from "next/image";
import { type KeyboardEvent, useRef, useState } from "react";
import { Icon } from "./icon";

type Props = { images: { src: string; alt: string }[]; labels: { close: string; previous: string; next: string } };

/** Thumbnails that open the whole picture in a dialog. */
export function Gallery({ images, labels }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const shown = current === null ? undefined : images[current];
  const move = (by: number) => setCurrent((i) => ((i ?? 0) + by + images.length) % images.length);

  function onKeyDown(event: KeyboardEvent) {
    if (images.length < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    const forward = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    move(event.key === forward ? 1 : -1);
  }

  const button = "grid size-12 place-items-center rounded-xl border border-line bg-card text-ink hover:border-accent hover:text-accent";
  return (
    <>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(260px,100%),1fr))] gap-4">
        {images.map(({ src, alt }, i) => (
          <li key={src}>
            <button
              type="button"
              onClick={() => { setCurrent(i); dialog.current?.showModal(); }}
              className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-line bg-card hover:border-accent"
            >
              <Image src={src} alt={alt} fill sizes="(max-width: 600px) 100vw, 360px" className="object-cover object-top" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialog}
        aria-label={shown?.alt}
        onClose={() => setCurrent(null)}
        onKeyDown={onKeyDown}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-bg text-ink"
      >
        {shown && (
          <div className="flex h-full flex-col gap-4 p-4">
            <div className="flex justify-end">
              <button type="button" onClick={() => dialog.current?.close()} aria-label={labels.close} className={button}><Icon name="close" /></button>
            </div>
            <div className="relative min-h-0 flex-1">
              <Image key={shown.src} src={shown.src} alt={shown.alt} fill sizes="100vw" className="object-contain" />
            </div>
            {images.length > 1 && (
              <div className="flex items-center justify-center gap-4">
                <button type="button" onClick={() => move(-1)} aria-label={labels.previous} className={button}><Icon name="back" className="rtl:-scale-x-100" /></button>
                <span dir="ltr" className="text-muted">{current! + 1} / {images.length}</span>
                <button type="button" onClick={() => move(1)} aria-label={labels.next} className={button}><Icon name="back" className="ltr:-scale-x-100" /></button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
