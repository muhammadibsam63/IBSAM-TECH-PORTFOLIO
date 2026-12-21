import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Archive, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { updateMessageAction } from "@/app/admin/actions";
import SubmitButton from "@/components/admin/SubmitButton";

export const dynamic = "force-dynamic";

export default async function MessageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const message = await db.message.findUnique({ where: { id } }).catch(() => null);
  if (!message) notFound();

  if (!message.read) {
    await db.message.update({ where: { id }, data: { read: true } }).catch(() => undefined);
  }

  const replyHref = `mailto:${message.email}?subject=${encodeURIComponent(
    `Re: ${message.subject}`,
  )}`;

  return (
    <div className="mx-auto max-w-[900px]">
      <Link
        href="/admin/messages"
        className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted"
      >
        <ArrowLeft size={13} aria-hidden />
        Back to inbox
      </Link>

      <header className="mt-6 border border-line bg-[#07131C] p-6 md:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Message</p>
            <h1 className="display mt-4 text-[clamp(1.5rem,3vw,2.2rem)]">
              {message.subject.toUpperCase()}
            </h1>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {message.name} · {message.email}
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#5f5f5f]">
              {message.createdAt.toISOString().slice(0, 16).replace("T", " ")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={replyHref} className="btn btn-accent h-[40px] px-4 text-[12px]">
              <Reply size={13} aria-hidden />
              Reply by email
            </a>
          </div>
        </div>

        <div className="mt-7 whitespace-pre-wrap border-t border-line pt-6 text-[14px] leading-relaxed text-[#d5d5d5]">
          {message.body}
        </div>
      </header>

      <div className="mt-4 flex flex-wrap gap-2">
        <form action={updateMessageAction}>
          <input type="hidden" name="id" value={message.id} />
          <input type="hidden" name="intent" value={message.read ? "unread" : "read"} />
          <SubmitButton className="btn btn-ghost h-[40px] px-4 text-[11px]">
            {message.read ? <Mail size={13} aria-hidden /> : <MailOpen size={13} aria-hidden />}
            Mark {message.read ? "unread" : "read"}
          </SubmitButton>
        </form>

        <form action={updateMessageAction}>
          <input type="hidden" name="id" value={message.id} />
          <input type="hidden" name="intent" value={message.archived ? "restore" : "archive"} />
          <SubmitButton className="btn btn-ghost h-[40px] px-4 text-[11px]">
            <Archive size={13} aria-hidden />
            {message.archived ? "Restore" : "Archive"}
          </SubmitButton>
        </form>

        <form action={updateMessageAction}>
          <input type="hidden" name="id" value={message.id} />
          <input type="hidden" name="intent" value="delete" />
          <SubmitButton
           
            className="btn h-[40px] border border-[#5a2222] px-4 text-[11px] text-[#e08b8b]"
          >
            <Trash2 size={13} aria-hidden />
            Delete
          </SubmitButton>
        </form>
      </div>
    </div>
  );
}
