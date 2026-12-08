import { colors } from "../color";

export type BadgeTone = keyof typeof colors.badge;

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

/** Small colored pill for statuses, roles and flags. */
function StatusBadge({ label, tone = "neutral" }: StatusBadgeProps) {
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${colors.badge[tone]}`}>
      {label}
    </span>
  );
}
export default StatusBadge;
