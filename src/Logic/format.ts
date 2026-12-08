import type { Role } from "../Models/Auth";
import type { AnswerValue, Question } from "../Models/Forms";
import { ROOM_TYPES, type RoomType } from "../Models/Portal";
import { strings } from "../string";

/** "08/12/2026" (locale date) or "—". */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleDateString();
}

/** "08/12/2026, 14:30" or "—". */
export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  return new Date(value).toLocaleString([], { dateStyle: "short", timeStyle: "short" });
}

/** 1200 / "1200.5" → "1,200.50". */
export function formatMoney(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "—";
  return Number(value).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function roleLabel(role: Role): string {
  switch (role) {
    case "ADMIN":
      return strings.roleAdmin.en;
    case "MANAGER":
      return strings.roleManager.en;
    case "STAFF":
      return strings.roleStaff.en;
    case "CLIENT":
      return strings.roleClient.en;
  }
}

/** Date → "YYYY-MM-DD" (local day, the format the API accepts for date-only fields). */
export function toDateInput(date: Date | null): string | undefined {
  if (!date) return undefined;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** ISO string → Date (or null). */
export function fromIso(value: string | null | undefined): Date | null {
  return value ? new Date(value) : null;
}

export function roomTypeLabel(type: RoomType): string {
  return {
    studio: strings.roomTypeStudio.en,
    double: strings.roomTypeDouble.en,
    king: strings.roomTypeKing.en,
    penthouse: strings.roomTypePenthouse.en,
  }[type];
}

export const roomTypeOptions = ROOM_TYPES.map((type) => ({ id: type, name: roomTypeLabel(type) }));

/** Whole nights between two dates. */
export function nightsBetween(from: string, to: string): number {
  return Math.max(0, Math.round((new Date(to).getTime() - new Date(from).getTime()) / 86_400_000));
}

/** "2× Koshary, 1× Mint tea" from order item details (null = deleted item). */
export function summarizeOrderItems(details: ({ id: string; name: string } | null)[] | undefined): string {
  if (!details?.length) return "—";
  const counts = new Map<string, { name: string; count: number }>();
  details.forEach((detail) => {
    const key = detail?.id ?? "deleted";
    const entry = counts.get(key) ?? { name: detail?.name ?? strings.deletedItem.en, count: 0 };
    entry.count += 1;
    counts.set(key, entry);
  });
  return [...counts.values()].map(({ name, count }) => `${count}× ${name}`).join(", ");
}

type AnswerQuestion = Pick<Question, "label" | "type" | "options">;

/** Human readable value of an answer. */
export function formatAnswer(question: AnswerQuestion | undefined, value: AnswerValue): string {
  if (value === null || value === undefined) return "—";
  const options = question?.options ?? [];
  if (question?.type === "select" && typeof value === "number") return options[value] ?? String(value);
  if (question?.type === "multiple_choices" && Array.isArray(value)) {
    return value.map((index) => options[index] ?? String(index)).join(", ");
  }
  return String(value);
}
