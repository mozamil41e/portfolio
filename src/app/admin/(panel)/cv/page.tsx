import { CvForm } from "@/components/admin/cv-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function CvPage() {
  await requireAdmin();
  const { showCv, cvFile } = await db().settings.findUniqueOrThrow({
    where: { id: 1 },
    select: { showCv: true, cvFile: { select: { id: true, name: true } } },
  });
  return <CvForm showCv={showCv} file={cvFile} />;
}
