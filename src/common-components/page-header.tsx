import type { ReactNode } from "react";
import { colors } from "../color";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Buttons on the right. */
  actions?: ReactNode;
}

/** Title row at the top of every page. */
function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-row flex-wrap items-end gap-4 mb-6">
      <div className="flex flex-col gap-1">
        <h1 className={`text-2xl font-semibold ${colors.pageHeader.title}`}>{title}</h1>
        {subtitle && <p className={`text-sm ${colors.pageHeader.subtitle}`}>{subtitle}</p>}
      </div>
      {actions && <div className="ml-auto flex flex-row flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
export default PageHeader;
