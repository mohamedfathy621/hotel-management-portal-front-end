import type { ISendRequest } from "../interfaces/ISendRequests";
import type { IChatService } from "../interfaces/IChatService";
import type { ListQuery, Paginated } from "../../Models/Api";
import type { ChatMessage, Conversation, StartChatInput } from "../../Models/Live";
import { createApi, type Api } from "./apiHelpers";

export class ChatService implements IChatService {
  public static inject = ["ISendRequest"] as const;
  private api: Api;

  constructor(sendRequest: ISendRequest) {
    this.api = createApi(sendRequest);
  }

  start(input: StartChatInput): Promise<Conversation[]> {
    return this.api.post<Conversation[]>("/chats", input);
  }

  listConversations(query?: ListQuery): Promise<Paginated<Conversation>> {
    return this.api.list<Conversation>("/chats", query);
  }

  listMessages(conversationId: string, query?: ListQuery): Promise<Paginated<ChatMessage>> {
    return this.api.list<ChatMessage>(`/chats/${conversationId}/messages`, query);
  }

  send(conversationId: string, body: string): Promise<ChatMessage> {
    return this.api.post<ChatMessage>(`/chats/${conversationId}/messages`, { body });
  }
}
