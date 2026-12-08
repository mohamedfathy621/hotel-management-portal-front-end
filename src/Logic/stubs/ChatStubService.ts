import type { IChatService } from "../interfaces/IChatService";
import type { ListQuery, Paginated } from "../../Models/Api";
import { ApiError } from "../../Models/Api";
import type { ChatMessage, Conversation, StartChatInput } from "../../Models/Live";
import { stubDb, type StubChatMessage, type StubConversation, type StubUser } from "./stubDb";
import { currentStubUser, isStubStaff } from "./stubSession";
import { stubBus } from "./stubBus";
import { delay, findOr404, notFound, nowIso, paginate, uuid } from "./stubUtils";

function toMessage(m: StubChatMessage): ChatMessage {
  const sender = stubDb.users.find((u) => u.id === m.senderId);
  return {
    id: m.id,
    conversationId: m.conversationId,
    senderType: m.senderType,
    sender: sender ? { id: sender.id, name: sender.name } : null,
    body: m.body,
    createdAt: m.createdAt,
  };
}

function expand(c: StubConversation): Conversation {
  const client = stubDb.clients.find((candidate) => candidate.id === c.clientId);
  const staff = stubDb.users.find((u) => u.id === c.staffId);
  const last = stubDb.chatMessages
    .filter((m) => m.conversationId === c.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  return {
    ...c,
    client: { id: c.clientId, name: client?.name ?? "", email: client?.email ?? "" },
    staff: { id: c.staffId, name: staff?.name ?? "" },
    messages: last ? [{ id: last.id, conversationId: last.conversationId, senderType: last.senderType, body: last.body, createdAt: last.createdAt }] : [],
  };
}

const participants = (c: StubConversation) => (u: StubUser) => u.id === c.staffId || u.clientId === c.clientId;

function forParticipant(user: StubUser, conversationId: string): StubConversation {
  const conversation = stubDb.conversations.find((c) => c.id === conversationId);
  if (!conversation || !participants(conversation)(user)) notFound("Conversation");
  return conversation;
}

function addMessage(conversation: StubConversation, user: StubUser, body: string): ChatMessage {
  const message: StubChatMessage = {
    id: uuid(),
    conversationId: conversation.id,
    senderId: user.id,
    senderType: isStubStaff(user) ? "STAFF" : "CLIENT",
    body: body.trim(),
    createdAt: nowIso(),
  };
  stubDb.chatMessages.push(message);
  conversation.lastMessageAt = message.createdAt;
  conversation.updatedAt = message.createdAt;
  const result = toMessage(message);
  stubBus.emit("chat:message", result, participants(conversation));
  return result;
}

export class ChatStubService implements IChatService {
  async start({ clientIds, message }: StartChatInput): Promise<Conversation[]> {
    const user = currentStubUser();
    if (!isStubStaff(user)) throw new ApiError(403, "Only staff can start conversations");
    const now = new Date().toISOString();
    const missing = clientIds.filter(
      (id) => !stubDb.users.some((u) => u.clientId === id && u.isActive && (!u.expiresAt || u.expiresAt > now)),
    );
    if (missing.length) throw new ApiError(400, "Some clients have no active guest account", { clientIds: missing });

    const started = clientIds.map((clientId) => {
      findOr404(stubDb.clients, clientId, "Client");
      let conversation = stubDb.conversations.find((c) => c.clientId === clientId && c.staffId === user.id);
      if (!conversation) {
        conversation = { id: uuid(), clientId, staffId: user.id, lastMessageAt: nowIso(), createdAt: nowIso(), updatedAt: nowIso() };
        stubDb.conversations.push(conversation);
      }
      if (message) addMessage(conversation, user, message);
      const result = expand(conversation);
      stubBus.emit("chat:started", result, (u) => u.clientId === clientId);
      return result;
    });
    return delay(started);
  }

  async listConversations(query: ListQuery = {}): Promise<Paginated<Conversation>> {
    const user = currentStubUser();
    const items = stubDb.conversations
      .filter((c) => (isStubStaff(user) ? c.staffId === user.id : c.clientId === user.clientId))
      .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt))
      .map(expand);
    return paginate(items, query);
  }

  async listMessages(conversationId: string, query: ListQuery = {}): Promise<Paginated<ChatMessage>> {
    forParticipant(currentStubUser(), conversationId);
    const items = stubDb.chatMessages
      .filter((m) => m.conversationId === conversationId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(toMessage);
    return paginate(items, query);
  }

  async send(conversationId: string, body: string): Promise<ChatMessage> {
    const user = currentStubUser();
    return delay(addMessage(forParticipant(user, conversationId), user, body));
  }
}
