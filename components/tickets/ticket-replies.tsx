import {
  displayUserName,
  formatTicketDate,
} from "@/components/tickets/ticket-utils";

export type ReplyItem = {
  id: string;
  body: string;
  createdAt: Date | string;
  attachmentName?: string | null;
  author: { name?: string | null; mobile?: string | null; role?: string };
};

type TicketRepliesProps = {
  replies: ReplyItem[];
};

export function TicketReplies({ replies }: TicketRepliesProps) {
  if (replies.length === 0) {
    return (
      <p className="text-sm text-ink-soft">هنوز پاسخی ثبت نشده است.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-0 border border-ink/20">
      {replies.map((reply, index) => (
        <li
          key={reply.id}
          className="border-b border-ink/10 px-3 py-3 last:border-b-0"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-medium text-ink">
              <span
                className="me-2 font-mono text-[10px] text-ink-soft"
                data-latin-nums="true"
              >
                R-{String(index + 1).padStart(2, "0")}
              </span>
              {displayUserName(reply.author)}
            </p>
            <time
              className="font-mono text-[10px] text-ink-soft"
              data-latin-nums="true"
            >
              {formatTicketDate(reply.createdAt)}
            </time>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{reply.body}</p>
          {reply.attachmentName ? (
            <p className="mt-2 text-xs text-ink-soft">
              پیوست: {reply.attachmentName}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
