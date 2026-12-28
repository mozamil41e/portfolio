import { notFound } from "next/navigation";
import { ClientsSection } from "@/components/admin/clients-section";
import { GallerySection } from "@/components/admin/gallery-section";
import { ProjectForm } from "@/components/admin/project-form";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  const project = Number.isSafeInteger(id) ? await db().project.findUnique({ where: { id }, include: { images: { orderBy: { id: "asc" } }, clients: { orderBy: { id: "asc" } } } }) : null;
  if (!project) notFound();
  return (
    <>
      <ProjectForm project={project} />
      <GallerySection projectId={project.id} images={project.images} />
      <ClientsSection projectId={project.id} clients={project.clients} />
    </>
  );
}
