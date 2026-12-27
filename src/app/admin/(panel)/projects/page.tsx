import Link from "next/link";
import { Notice } from "@/components/admin/notice";
import { ProjectRow } from "@/components/admin/project-row";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const DONE: Record<string, string> = { saved: "حُفظ المشروع. قد يستغرق ظهور التعديل في الموقع دقيقة.", deleted: "حُذف المشروع." };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  await requireAdmin();
  const { done = "" } = await searchParams;
  const projects = await db().project.findMany({
    select: { id: true, nameAr: true, imageUrl: true, visible: true },
    orderBy: [{ position: "asc" }, { id: "asc" }],
  });
  return (
    <>
      <Notice result={{ ok: DONE[done] }} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="title">المشاريع</h1>
          <p className="text-muted">الترتيب هنا هو ترتيب ظهورها في الموقع.</p>
        </div>
        <Link href="/admin/projects/new" className="btn">إضافة مشروع</Link>
      </div>
      {projects.length ? (
        <ul className="border-b border-line">
          {projects.map((project, i) => (
            <ProjectRow key={project.id} project={project} first={i === 0} last={i === projects.length - 1} />
          ))}
        </ul>
      ) : (
        <p className="text-muted">لا توجد مشاريع. أضف مشروعًا ليظهر في الموقع.</p>
      )}
    </>
  );
}
