import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import CommonButton from "./common-button";
import { formatDateTime } from "../Logic/format";
import { strings } from "../string";
import { colors } from "../color";

export interface ChatThreadMessage {
  id: string;
  body: string;
  mine: boolean;
  author?: string;
  at: string;
}

interface ChatThreadProps {
  /** Oldest first. */
  messages: ChatThreadMessage[];
  /** Resolve true to clear the composer. */
  onSend: (body: string) => Promise<boolean>;
  header?: ReactNode;
  loading?: boolean;
  emptyText?: string;
}

/** Message bubbles + composer; keeps the newest message in view. */
function ChatThread({ messages, onSend, header, loading = false, emptyText = strings.noMessages.en }: ChatThreadProps) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [messages]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    const ok = await onSend(body);
    setSending(false);
    if (ok) setDraft("");
  };

  return (
    <div className={`flex flex-col h-full min-h-0 rounded-xl border ${colors.chat.panel}`}>
      {header && <div className={`px-4 py-3 border-b ${colors.chat.divider}`}>{header}</div>}
      <div ref={scroller} className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col gap-3">
        {loading ? (
          <p className={`text-sm m-auto ${colors.chat.meta}`}>{strings.pleaseWait.en}</p>
        ) : messages.length === 0 ? (
          <p className={`text-sm m-auto ${colors.chat.meta}`}>{emptyText}</p>
        ) : (
          messages.map((message) => (
            <div key={message.id} className={`flex flex-col max-w-[80%] ${message.mine ? "self-end items-end" : "self-start items-start"}`}>
              <div className={`px-4 py-2 rounded-2xl text-sm whitespace-pre-wrap break-words ${message.mine ? colors.chat.mine : colors.chat.theirs}`}>
                {message.body}
              </div>
              <span className={`text-xs mt-1 ${colors.chat.meta}`}>
                {message.author && !message.mine ? `${message.author} · ` : ""}
                {formatDateTime(message.at)}
              </span>
            </div>
          ))
        )}
      </div>
      <form onSubmit={submit} className={`flex flex-row gap-3 p-3 border-t ${colors.chat.divider}`}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={strings.typeMessage.en}
          aria-label={strings.typeMessage.en}
          className={`flex-1 min-w-0 rounded-xl border-2 p-2 outline-none ${colors.input.border} ${colors.input.focus}`}
        />
        <CommonButton type="primary" size="basic" htmlType="submit" disabled={sending || !draft.trim()}>
          <i className="bx bx-send text-lg"></i>
          <span className="hidden sm:inline">{strings.send.en}</span>
        </CommonButton>
      </form>
    </div>
  );
}
export default ChatThread;
