import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getSession } from "@/lib/auth";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin/projects");
  return (
    <main className="grid flex-1 place-items-center px-5 py-12">
      <LoginForm />
    </main>
  );
}
