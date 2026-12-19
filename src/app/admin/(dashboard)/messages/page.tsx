import Link from "next/link";
import { Mail, MailOpen, Archive, CheckCheck } from "lucide-react";
import { db } from "@/lib/db";
import { markAllReadAction, updateMessageAction } from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const archived = view === "archived";

  const [messages, unread, archivedCount] = await Promise.all([
    db.message
      .findMany({
        where: archived ? { archived: true } : { archived: false },
        orderBy: { createdAt: "desc" },
      })
      .catch(() => []),
    db.message.count({ where: { read: false, archived: false } }).catch(() => 0),
    db.message.count({ where: { archived: true } }).catch(() => 0),
  ]);

  return (
    <div className="mx-auto max-w-[1180px]">
      <header className="flex flex-col gap-4 border-b border-line pb-7 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">Inbox</p>
          <h1 className="display mt-4 text-[clamp(1.9rem,4vw,3rem)]">MESSAGES.</h1>
          <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-muted">
            Every message submitted through the contact form. Nothing here is sent to a third
            party.
          </p>
        </div>
        <form action={markAllReadAction}>
          <SubmitButton className="btn btn-ghost h-[42px] px-4 text-[12px]">
            <CheckCheck size={14} aria-hidden />
            Mark all read
          </SubmitButton>
        </form>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Link
          href="/admin/messages"
          className={`border px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] ${
            archived ? "border-line text-muted" : "border-accent/40 text-accent"
          }`}
        >
          Inbox {unread > 0 ? `(${unread})` : ""}
        </Link>
        <Link
          href="/admin/messages?view=archived"
          className={`border px-3 py-2 font-mono text-[9px] uppercase tracking-[0.16em] ${
            archived ? "border-accent/40 text-accent" : "border-line text-muted"
          }`}
        >
          Archived ({archivedCount})
        </Link>
      </div>

      {messages.length === 0 ? (
        <p className="mt-6 border border-line bg-[#100722] p-8 text-sm text-muted">
          {archived ? "Nothing archived." : "The inbox is empty."}
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-line border border-line bg-[#100722]">
          {messages.map((message) => (
            <li key={message.id} className="px-4 py-4 md:px-5">
              <div className="flex flex-wrap items-start gap-4">
                <span className="mt-1.5">
                  {message.read ? (
                    <MailOpen size={14} className="text-[#4a4a4a]" aria-hidden />
                  ) : (
                    <Mail size={14} className="text-accent" aria-hidden />
                  )}
                </span>

                <Link href={`/admin/messages/${message.id}`} className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className={`text-[14px] ${message.read ? "text-[#cfcfcf]" : "text-ink"}`}>
                      {message.subject}
                    </p>
                    <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                      {message.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                    </p>
                  </div>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    {message.name} · {message.email}
                  </p>
                  <p className="mt-2 line-clamp-2 max-w-[90ch] text-[13px] leading-relaxed text-muted">
                    {message.body}
                  </p>
                </Link>

                <div className="flex items-center gap-1.5">
                  <form action={updateMessageAction}>
                    <input type="hidden" name="id" value={message.id} />
                    <input type="hidden" name="intent" value={message.read ? "unread" : "read"} />
                    <SubmitButton
                     
                      title={message.read ? "Mark unread" : "Mark read"}
                      className="flex h-8 w-8 items-center justify-center border border-line text-muted"
                    >
                      {message.read ? <Mail size={13} aria-hidden /> : <MailOpen size={13} aria-hidden />}
                    </SubmitButton>
                  </form>
                  <form action={updateMessageAction}>
                    <input type="hidden" name="id" value={message.id} />
                    <input type="hidden" name="intent" value={archived ? "restore" : "archive"} />
                    <SubmitButton
                     
                      title={archived ? "Restore" : "Archive"}
                      className="flex h-8 w-8 items-center justify-center border border-line text-muted"
                    >
                      <Archive size={13} aria-hidden />
                    </SubmitButton>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
