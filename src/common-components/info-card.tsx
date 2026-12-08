import type { ReactNode } from "react";
import { colors } from "../color";

interface InfoCardProps {
  title: string;
  /** Big number / text. */
  value?: ReactNode;
  icon?: string;
  /** Makes the card clickable. */
  onClick?: () => void;
  children?: ReactNode;
}

/** White card with an icon, a title and a value or free content (dashboards, quick links). */
function InfoCard({ title, value, icon, onClick, children }: InfoCardProps) {
  return (
    <div
      onClick={onClick}
      className={`flex flex-col gap-3 p-5 rounded-xl border ${colors.card.container} ${onClick ? `cursor-pointer transition-colors ${colors.card.hover}` : ""}`}
    >
      <div className="flex flex-row items-center gap-3">
        {icon && <i className={`${icon} text-2xl ${colors.card.icon}`}></i>}
        <h2 className={`text-sm font-semibold ${colors.card.title}`}>{title}</h2>
      </div>
      {value !== undefined && (
        <p className={`text-3xl font-semibold ${colors.card.value}`}>{value}</p>
      )}
      {children}
    </div>
  );
}
export default InfoCard;
