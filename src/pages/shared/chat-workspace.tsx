import { useState } from "react";
import PageHeader from "../../common-components/page-header";
import CommonButton from "../../common-components/common-button";
import CommonInputField from "../../common-components/common-input-field";
import ChatThread, { type ChatThreadMessage } from "../../common-components/chat-thread";
import SearchBar, { type SearchResult } from "../../common-components/search-bar";
import FormDialog from "../../common-components/form-dialog";
import StatusBadge from "../../common-components/status-badge";
import IconButton from "../../common-components/icon-button";
import LoadingSpinner from "../../common-components/Loading-Spinner";
import { useAppSelector } from "../../hooks";
import { useAsyncAction } from "../../Logic/hooks/useAsyncAction";
import { useAsyncData } from "../../Logic/hooks/useAsyncData";
import { useSocketEvent } from "../../Logic/hooks/useSocketEvent";
import { searchClients } from "../../Logic/hooks/useOptions";
import { formatDateTime } from "../../Logic/format";
import type { ChatMessage, Conversation } from "../../Models/Live";
import appinjector from "../../DI";
import { strings } from "../../string";
import { colors } from "../../color";

const chatService = appinjector.resolve("IChatService");

/** Conversation list + thread. Staff can start chats; guests answer theirs. Live via chat:* events. */
function ChatWorkspace() {
  const user = useAppSelector((state) => state.auth.user);
  const isGuest = user?.role === "CLIENT";
  const conversations = useAsyncData(() => chatService.listConversations({ limit: 100 }).then((r) => r.items));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = conversations.data?.find((c) => c.id === selectedId) ?? null;
  const messages = useAsyncData(
    () => (selectedId ? chatService.listMessages(selectedId, { limit: 100 }).then((r) => [...r.items].reverse()) : Promise.resolve([])),
    selectedId ?? "",
  );
  const send = useAsyncAction();

  // New chat (staff)
  const [starting, setStarting] = useState(false);
  const [picked, setPicked] = useState<SearchResult[]>([]);
  const [opening, setOpening] = useState("");
  const start = useAsyncAction();

  const appendMessage = (message: ChatMessage) =>
    messages.setData((list) => (list && !list.some((m) => m.id === message.id) ? [...list, message] : list));

  useSocketEvent("chat:message", (message) => {
    if (message.conversationId === selectedId) appendMessage(message);
    conversations.reload();
  });
  useSocketEvent("chat:started", () => conversations.reload());

  const isMine = (m: ChatMessage) => (isGuest ? m.senderType === "CLIENT" : m.sender?.id === user?.id);
  const thread: ChatThreadMessage[] = (messages.data ?? []).map((m) => ({
    id: m.id,
    body: m.body,
    mine: isMine(m),
    author: m.sender?.name ?? strings.formerGuest.en,
    at: m.createdAt,
  }));

  const sendMessage = async (body: string) => {
    if (!selectedId) return false;
    const message = await send.run(() => chatService.send(selectedId, body), { toastError: true });
    if (message) appendMessage(message);
    return message !== undefined;
  };

  const startChats = async () => {
    const started = await start.run(
      () => chatService.start({ clientIds: picked.map((p) => p.id), message: opening.trim() || undefined }),
      { success: strings.chatStarted.en },
    );
    if (!started) return;
    setStarting(false);
    conversations.reload();
    if (started[0]) setSelectedId(started[0].id);
  };

  const otherParty = (c: Conversation) => (isGuest ? c.staff.name : c.client.name);

  return (
    <>
      <PageHeader
        title={strings.chats.en}
        subtitle={isGuest ? strings.guestChatsSubtitle.en : strings.chatsSubtitle.en}
        actions={
          !isGuest && (
            <CommonButton
              type="primary"
              size="basic"
              onClick={() => {
                setPicked([]);
                setOpening("");
                start.reset();
                setStarting(true);
              }}
            >
              <i className="bx bx-message-add text-lg"></i>
              {strings.newChat.en}
            </CommonButton>
          )
        }
      />
      <div className="grid grid-cols-1 md:grid-cols-[18rem_1fr] gap-4 h-[70vh]">
        <div className={`flex flex-col min-h-0 overflow-y-auto rounded-xl border ${colors.chat.panel}`}>
          {conversations.loading ? (
            <div className="p-6">
              <LoadingSpinner />
            </div>
          ) : (conversations.data ?? []).length === 0 ? (
            <p className={`text-sm p-4 ${colors.chat.meta}`}>{strings.noConversations.en}</p>
          ) : (
            conversations.data!.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`text-left px-4 py-3 border-b cursor-pointer ${colors.chat.divider} ${c.id === selectedId ? colors.chat.itemSelected : colors.chat.item}`}
              >
                <div className="flex flex-row items-center gap-2">
                  <span className="text-sm font-semibold truncate flex-1">{otherParty(c)}</span>
                  <span className={`text-xs ${colors.chat.meta}`}>{formatDateTime(c.lastMessageAt)}</span>
                </div>
                <p className={`text-xs truncate ${colors.chat.meta}`}>{c.messages[0]?.body ?? "—"}</p>
              </button>
            ))
          )}
        </div>
        {selected ? (
          <ChatThread
            header={
              <div className="flex flex-col">
                <span className="font-semibold">{otherParty(selected)}</span>
                {!isGuest && <span className={`text-xs ${colors.chat.meta}`}>{selected.client.email}</span>}
              </div>
            }
            messages={thread}
            loading={messages.loading}
            onSend={sendMessage}
          />
        ) : (
          <div className={`hidden md:flex items-center justify-center rounded-xl border ${colors.chat.panel}`}>
            <p className={`text-sm ${colors.chat.meta}`}>{strings.pickConversation.en}</p>
          </div>
        )}
      </div>

      <FormDialog
        open={starting}
        title={strings.newChat.en}
        onClose={() => setStarting(false)}
        onSubmit={startChats}
        saving={start.running}
        error={start.error}
        submitLabel={strings.startChat.en}
        submitDisabled={picked.length === 0}
      >
        <div className="relative">
          <SearchBar
            type="Select"
            id="chat-client-picker"
            label={strings.addGuests.en}
            minimumSearchLength={2}
            searchFunction={searchClients}
            choice={null}
            setChoice={(choice) => {
              if (choice && !picked.some((p) => p.id === choice.id)) setPicked([...picked, choice]);
            }}
          />
        </div>
        <div className="flex flex-row flex-wrap gap-2">
          {picked.map((p) => (
            <span key={p.id} className="inline-flex items-center gap-1">
              <StatusBadge label={p.name} tone="info" />
              <IconButton icon="bx bx-x" label={strings.delete.en} onClick={() => setPicked(picked.filter((x) => x.id !== p.id))} />
            </span>
          ))}
        </div>
        <p className={`text-xs ${colors.form.hint}`}>{strings.chatGuestAccountHint.en}</p>
        <CommonInputField type="text-box" id="chat-opening" label={strings.openingMessage.en} value={opening} setValue={setOpening} />
      </FormDialog>
    </>
  );
}
export default ChatWorkspace;
