import { SkillSection } from "@/components/admin/skill-section";
import { requireAdmin } from "@/lib/auth";
import { SKILL_GROUPS } from "@/lib/content";
import { db } from "@/lib/db";
import ar from "../../../../../messages/ar.json";

export default async function SkillsPage() {
  await requireAdmin();
  const skills = await db().skill.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  return (
    <>
      <h1 className="title">المهارات</h1>
      {SKILL_GROUPS.map((group) => (
        <SkillSection key={group} group={group} name={ar.skills[group]} skills={skills.filter((s) => s.group === group)} />
      ))}
    </>
  );
}
