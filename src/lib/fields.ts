import { z } from "zod";

/** Control characters have no place in a field; line breaks and tabs stay. */
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;

/** Cleaned before it is measured, because forms send each line break as two
 * characters while the browser counts it as one. */
export const text = (max: number) =>
  z.string().transform((value) => value.replace(/\r\n?/g, "\n").replace(CONTROL, "").trim()).pipe(z.string().max(max));

/** Needs something that can be seen, so invisible characters are not enough. */
export const requiredText = (max: number) => text(max).pipe(z.string().regex(/[^\s\p{Cf}]/u));

export const link = z.union([z.literal(""), z.url({ protocol: /^https?$/ }).max(500)]);

/** A page on the given site; "https://" may be left out. */
export const pageOn = (...hosts: string[]) =>
  z.string().trim()
    .transform((value) => (value && !/^https?:\/\//i.test(value) ? `https://${value}` : value))
    .pipe(link)
    .refine((value) => {
      if (!value) return true;
      const hostname = URL.parse(value)?.hostname ?? "";
      return hosts.some((host) => hostname === host || hostname.endsWith(`.${host}`));
    });

export const email = z.string().trim().pipe(z.email().max(254));
export const id = z.coerce.number().int().positive();
