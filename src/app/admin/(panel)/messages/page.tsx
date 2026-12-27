import { MessageRow } from "@/components/admin/message-row";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function MessagesPage() {
  await requireAdmin();
  const messages = await db().message.findMany({ orderBy: { id: "desc" }, take: 200 });
  const date = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Riyadh" });
  return (
    <>
      <h1 className="title">رسائل الزوار</h1>
      {messages.length ? (
        <ul className="border-b border-line">
          {messages.map((m) => <MessageRow key={m.id} message={{ ...m, date: date.format(m.createdAt) }} />)}
        </ul>
      ) : (
        <p className="text-muted">لا توجد رسائل. ستظهر هنا رسائل نموذج التواصل.</p>
      )}
    </>
  );
}
