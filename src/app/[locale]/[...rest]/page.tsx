import { notFound } from "next/navigation";

// Not kept, so that made-up addresses do not fill the page cache.
export const dynamic = "force-dynamic";

export default function UnknownPage() {
  notFound();
}
