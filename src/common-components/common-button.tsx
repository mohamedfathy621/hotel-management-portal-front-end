import type { CSSProperties } from "react";
import { colors } from "../color";

interface CommonButtonProps {
  type: "primary" | "secondary" | "dark" | "light" | "cancel";
  children: React.ReactNode;
  onClick: () => void;
  size: "full" | "basic";
  disabled?: boolean;
  style?: CSSProperties;
}

function CommonButton({
  type,
  children,
  onClick,
  size,
  disabled = false,
  style,
}: CommonButtonProps) {
  const buttonTheme = () => {
    switch (type) {
      case "primary":
        return `${colors.button.primary} py-2 px-4 rounded-2xl cursor-pointer hover:border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-0`;
      case "secondary":
        return `${colors.button.secondary} py-2 px-4 rounded-2xl cursor-pointer hover:border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-0`;
      case "dark":
        return `${colors.button.dark} py-2 px-4 rounded-2xl cursor-pointer hover:border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-0`;
      case "cancel":
        return `${colors.button.cancel} border py-2 px-4 rounded-2xl cursor-pointer hover:border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border`;
      case "light":
        return `${colors.button.light} border py-2 px-4 rounded-2xl cursor-pointer hover:border-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border`;
    }
  };
  const buttonSize = size === "full" ? "w-full" : "w-fit min-w-24";
  return (
    <button
      className={
        buttonTheme() +
        " " +
        buttonSize +
        "  flex flex-row gap-4 items-center justify-center"
      }
      onClick={onClick}
      disabled={disabled}
      style={style}
    >
      {children}
    </button>
  );
}
export default CommonButton;
