import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/project-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  const project = Number.isSafeInteger(id) ? await db().project.findUnique({ where: { id } }) : null;
  if (!project) notFound();
  return <ProjectForm project={project} />;
}
