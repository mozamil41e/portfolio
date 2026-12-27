"use client";

import { useEffect, useState } from "react";

/** Types the headline and the other phrases in turn; still for reduced motion. */
export function TypedRoles({ roles }: { roles: string[] }) {
  const [text, setText] = useState(roles[0]);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;

    function run() {
      clearInterval(timer);
      setText(roles[0]);
      if (motion.matches || roles.length < 2) return;
      let role = 0;
      let length = roles[0].length;
      let hold = 40;
      let erasing = true;
      timer = setInterval(() => {
        if (hold > 0) {
          hold--;
          return;
        }
        if (erasing && length === 0) {
          role = (role + 1) % roles.length;
          erasing = false;
        } else if (!erasing && length === roles[role].length) {
          erasing = true;
          hold = 40;
          return;
        }
        length += erasing ? -1 : 1;
        setText(roles[role].slice(0, length));
      }, 60);
    }

    run();
    motion.addEventListener("change", run);
    return () => {
      clearInterval(timer);
      motion.removeEventListener("change", run);
    };
  }, [roles]);

  return (
    <p role="img" aria-label={roles[0]} className="min-h-[1.6em] text-[clamp(21px,2.4vw,28px)] leading-[1.6] font-semibold">
      {text}
      <span aria-hidden="true" className="caret ms-[5px] inline-block h-[1.1em] w-0.5 bg-accent align-[-0.18em]" />
    </p>
  );
}
