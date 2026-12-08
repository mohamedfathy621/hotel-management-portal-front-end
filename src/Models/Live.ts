import type { ListQuery } from "./Api";

export type RoomServiceStatus = "PENDING" | "RESOLVED";

export interface RoomServiceRequest {
  id: string;
  clientId: string;
  reservationId: string | null;
  roomId: string | null;
  message: string;
  status: RoomServiceStatus;
  resolvedById: string | null;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  client?: { id: string; name: string };
  room?: { id: string; roomNumber: string } | null;
  reservation?: { id: string; branch: { id: string; name: string } } | null;
  resolvedBy?: { id: string; name: string } | null;
}

/** Payload of room_service:requested / room_service:resolved socket events. */
export interface RoomServiceNotification {
  id: string;
  status: RoomServiceStatus;
  message: string;
  client: { id: string; name: string };
  room: { id: string; roomNumber: string } | null;
  branch: { id: string; name: string } | null;
  resolvedBy: { id: string; name: string } | null;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
}

export interface RoomServiceQuery extends ListQuery {
  status?: RoomServiceStatus;
  clientId?: string;
}

export type ChatSenderType = "STAFF" | "CLIENT";

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderType: ChatSenderType;
  sender: { id: string; name: string } | null;
  body: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  clientId: string;
  staffId: string;
  lastMessageAt: string;
  createdAt: string;
  updatedAt: string;
  client: { id: string; name: string; email: string };
  staff: { id: string; name: string };
  /** Last message preview (0 or 1 entries). */
  messages: Omit<ChatMessage, "sender">[];
}

export interface StartChatInput {
  clientIds: string[];
  message?: string;
}

export interface BuffetAnnouncementInput {
  branchId?: string;
  message?: string;
}

export interface BuffetNotification {
  message: string;
  branch: { id: string; name: string } | null;
  announcedBy: { id: string; name: string };
  at: string;
}

export interface BuffetAnnouncementResult extends BuffetNotification {
  audience: "all" | "branch";
  recipients: number | null;
}
