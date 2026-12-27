import { AboutForm } from "@/components/admin/about-form";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/content";

export default async function AboutPage() {
  await requireAdmin();
  return <AboutForm settings={await getSettings()} />;
}
