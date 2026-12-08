import { colors } from "../color";

interface IconButtonProps {
  icon: string;
  /** Tooltip + accessible name. */
  label: string;
  onClick: () => void;
  tone?: "default" | "danger" | "primary";
  disabled?: boolean;
}

/** Compact round icon button for table rows. Doesn't trigger the row's click. */
function IconButton({ icon, label, onClick, tone = "default", disabled = false }: IconButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`h-8 w-8 inline-flex items-center justify-center rounded-full transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${colors.iconButton[tone]}`}
    >
      <i className={`${icon} text-lg`}></i>
    </button>
  );
}
export default IconButton;
