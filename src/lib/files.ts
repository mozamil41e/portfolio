import "server-only";
import sharp from "sharp";
import type { Prisma } from "@/generated/prisma/client";
import { CV_LIMIT, IMAGE_LIMIT } from "./limits";

export class UploadError extends Error {}

const IMAGE_FORMATS = ["jpeg", "png", "webp"];
/** A small file can unpack into a picture that fills the server's memory. */
const MAX_PIXELS = 100_000_000;

/** Re-encodes to WebP, which also drops location and camera data. */
export async function readImage(file: File, kind: "screenshot" | "portrait" | "logo") {
  if (file.size > IMAGE_LIMIT.bytes) throw new UploadError(IMAGE_LIMIT.error);
  let data: Buffer;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: MAX_PIXELS }).rotate();
    if (!IMAGE_FORMATS.includes((await image.metadata()).format)) throw new Error("Unsupported image format");
    data = await (
      kind === "portrait"
        ? image.resize(760, 760, { fit: "cover", position: "top" })
        : kind === "logo"
          ? image.resize(400, 400, { fit: "inside", withoutEnlargement: true })
          : image.resize(1600, undefined, { withoutEnlargement: true })
    ).webp({ quality: 84 }).toBuffer();
  } catch {
    throw new UploadError("تعذّرت قراءة الصورة. استخدم صورة بصيغة JPG أو PNG أو WebP.");
  }
  return { name: `${kind}.webp`, mime: "image/webp", data: new Uint8Array(data) };
}

export async function readPdf(file: File) {
  if (file.size > CV_LIMIT.bytes) throw new UploadError(CV_LIMIT.error);
  const data = new Uint8Array(await file.arrayBuffer());
  if (Buffer.from(data.subarray(0, 5)).toString() !== "%PDF-") throw new UploadError("الملف ليس بصيغة PDF.");
  return { name: [...file.name].slice(-200).join(""), mime: "application/pdf", data };
}

export async function saveFile(tx: Prisma.TransactionClient, file: { name: string; mime: string; data: Uint8Array<ArrayBuffer> }) {
  const { id } = await tx.storedFile.create({ data: file, select: { id: true } });
  return id;
}

/** Deletes an upload by its address; the images that ship with the site stay. */
export async function removeFile(tx: Prisma.TransactionClient, url: string) {
  if (url.startsWith("/files/")) await tx.storedFile.deleteMany({ where: { id: url.slice("/files/".length) } });
}
