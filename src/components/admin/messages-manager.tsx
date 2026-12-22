"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, Check, Reply, Trash2 } from "lucide-react";
import { deleteMessageAction, replyMessageAction, updateMessageStatusAction } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";

interface MsgItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  replyText: string;
  createdAt: string;
}

export function MessagesManager({ messages, mailConfigured }: { messages: MsgItem[]; mailConfigured: boolean }) {
  const router = useRouter();
  const { toast, confirm } = useToast();
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  const sendReply = async (id: string) => {
    setSending(true);
    try {
      const res = await replyMessageAction(id, replyText);
      if (!res.ok) {
        toast(res.error || "Could not send reply.", "error");
        return;
      }
      toast(
        res.mailSent
          ? "Reply sent via email and saved!"
          : "Reply saved in inbox. Configure Gmail SMTP / Resend in .env to email recipients.",
        res.mailSent ? "success" : "info"
      );
      setReplyingId(null);
      setReplyText("");
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Reply failed.", "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-xs font-mono text-accent">
            CONTACT INBOX · {mailConfigured ? "MAIL ACTIVE" : "MAIL ENV NOT SET"}
          </p>
          <h1 className="display-heading text-2xl sm:text-3xl font-bold mt-0.5">Messages</h1>
        </div>
        <span className="text-xs font-mono text-muted">{messages.length} total</span>
      </div>

      {messages.length === 0 ? (
        <div className="surface p-10 text-center text-sm font-mono text-muted">
          No messages yet. Contact form submissions appear here automatically alongside dual email alerts.
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m.id} className="surface p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded uppercase ${
                      m.status === "unread"
                        ? "bg-accent-soft text-accent font-semibold"
                        : "surface-soft text-muted"
                    }`}
                  >
                    {m.status}
                  </span>
                  <span className="font-semibold text-[var(--fg)]">{m.name}</span>
                  <span className="text-muted">&lt;{m.email}&gt;</span>
                  {m.phone && <span className="text-muted">· {m.phone}</span>}
                </div>
                <span className="text-muted">{new Date(m.createdAt).toLocaleString()}</span>
              </div>

              <h2 className="font-semibold text-base">{m.subject}</h2>
              <p className="text-sm text-muted whitespace-pre-wrap leading-relaxed">{m.message}</p>

              {m.replyText && (
                <div className="surface-soft p-3 text-xs space-y-1">
                  <div className="font-mono text-accent">SENT REPLY</div>
                  <p className="text-muted whitespace-pre-wrap">{m.replyText}</p>
                </div>
              )}

              {replyingId === m.id && (
                <div className="space-y-2 pt-2 border-t border-line">
                  <textarea
                    rows={4}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Write reply to ${m.name}...`}
                    className="w-full px-3 py-2 text-sm surface-soft outline-none focus:border-[var(--accent)]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => sendReply(m.id)}
                      className="px-4 py-1.5 text-xs font-mono font-semibold btn-accent disabled:opacity-60"
                    >
                      {sending ? "Sending..." : "Send Email Reply"}
                    </button>
                    <button type="button" onClick={() => setReplyingId(null)} className="px-3 py-1.5 text-xs font-mono btn-ghost">
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2 border-t border-line text-xs font-mono">
                <button
                  type="button"
                  onClick={() => {
                    setReplyingId(m.id);
                    setReplyText(m.replyText || "");
                  }}
                  className="px-3 py-1.5 btn-accent inline-flex items-center gap-1.5"
                >
                  <Reply className="h-3.5 w-3.5" /> Reply
                </button>
                {m.status === "unread" && (
                  <button
                    type="button"
                    onClick={() => updateMessageStatusAction(m.id, "read").then(() => router.refresh())}
                    className="px-3 py-1.5 btn-ghost inline-flex items-center gap-1"
                  >
                    <Check className="h-3 w-3" /> Mark Read
                  </button>
                )}
                {m.status !== "archived" && (
                  <button
                    type="button"
                    onClick={() => updateMessageStatusAction(m.id, "archived").then(() => router.refresh())}
                    className="px-3 py-1.5 btn-ghost inline-flex items-center gap-1"
                  >
                    <Archive className="h-3 w-3" /> Archive
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await confirm({ title: "Delete message?", description: "Permanently deletes this inquiry.", confirmText: "Delete", danger: true });
                    if (!ok) return;
                    await deleteMessageAction(m.id);
                    toast("Message deleted.");
                    router.refresh();
                  }}
                  className="px-3 py-1.5 btn-ghost inline-flex items-center gap-1 hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
