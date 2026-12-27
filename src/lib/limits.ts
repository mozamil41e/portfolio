const MB = 1024 * 1024;

/** Checked in the browser first, because an upload over the request limit in
 * next.config.ts leaves the connection stuck, and again on the server. */
export const IMAGE_LIMIT = { bytes: 8 * MB, error: "الصورة أكبر من 8 ميجابايت. اختر صورة أصغر." };
export const CV_LIMIT = { bytes: 5 * MB, error: "الملف أكبر من 5 ميجابايت. اختر ملفًا أصغر." };
