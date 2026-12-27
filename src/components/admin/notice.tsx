import type { FormResult } from "@/lib/admin-actions";

export function Notice({ result }: { result: FormResult }) {
  if (result?.error) return <p role="alert" className="rounded-[10px] bg-tint px-4 py-3 font-medium text-bad">{result.error}</p>;
  if (result?.ok) return <p role="status" className="rounded-[10px] bg-tint px-4 py-3 font-medium text-accent">{result.ok}</p>;
  return null;
}
