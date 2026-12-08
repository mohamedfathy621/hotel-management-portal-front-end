import React from "react";
import { colors } from "../color";

interface ContentContainerProps {
  children: React.ReactNode;
  onClick?: () => void;
  dimTheLights: boolean;
}

function ContentContainer({
  children,
  onClick,
  dimTheLights,
}: ContentContainerProps) {
  return (
    <div
      className={`w-full min-w-0 h-full min-h-screen ${dimTheLights ? `${colors.contentContainer.dim} lg:bg-linear-to-b ${colors.contentContainer.gradient}` : `bg-linear-to-b ${colors.contentContainer.gradient}`}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
export default ContentContainer;
