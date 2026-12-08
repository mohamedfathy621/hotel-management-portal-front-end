import type { ListQuery, Paginated } from "../../Models/Api";
import type { ChatMessage, Conversation, StartChatInput } from "../../Models/Live";

/**
 * Staff ↔ guest chat. Only staff start conversations (one per staff member + client, reused);
 * each client needs an active guest account. Messages arrive live as chat:message.
 */
export interface IChatService {
  start(input: StartChatInput): Promise<Conversation[]>;
  /** Own conversations, most recent activity first, with the last message. */
  listConversations(query?: ListQuery): Promise<Paginated<Conversation>>;
  /** Newest first. */
  listMessages(conversationId: string, query?: ListQuery): Promise<Paginated<ChatMessage>>;
  send(conversationId: string, body: string): Promise<ChatMessage>;
}
