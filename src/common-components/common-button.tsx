import type { CSSProperties } from "react";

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
        return "bg-[#1E104E]  text-white py-2 px-4 rounded-2xl cursor-pointer hover:text-[#1E104E] hover:bg-white hover:border-2 hover:border-[#1E104E]  transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#1E104E] disabled:hover:text-white disabled:hover:border-0";
      case "secondary":
        return "bg-[#450693]  text-white py-2 px-4 rounded-2xl cursor-pointer hover:text-[#450693] hover:bg-white hover:border-2 hover:border-[#450693]  transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#450693] disabled:hover:text-white disabled:hover:border-0";
      case "dark":
        return "bg-black  text-white py-2 px-4 rounded-2xl cursor-pointer hover:text-black hover:bg-white hover:border-2 hover:border-black  transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-black disabled:hover:text-white disabled:hover:border-0";
      case "cancel":
        return " bg-rose-600  text-white border py-2 px-4 rounded-2xl cursor-pointer hover:text-rose-600 hover:bg-white hover:border-2 hover:border-rose-600  transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-rose-600 disabled:hover:text-white disabled:hover:border disabled:hover:border-current";
      case "light":
        return "bg-white  text-[#450693] border py-2 px-4 rounded-2xl cursor-pointer hover:text-black hover:bg-white hover:border-2 hover:border-black  transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:text-[#450693] disabled:hover:border disabled:hover:border-current";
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
