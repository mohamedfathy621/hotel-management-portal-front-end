import { colors } from "../color";

interface LoadingSpinnerProps {
  size?: number;
}

function LoadingSpinner({ size = 8 }: LoadingSpinnerProps) {
  return (
    <div
      style={{ height: size * 4, width: size * 4 }}
      className={`aspect-square border-2 ${colors.spinner.track} ${colors.spinner.indicator} border-t-3 rounded-full animate-spin -translate-y-1/2 ${colors.spinner.text} pointer-events-none`}
    />
  );
}
export default LoadingSpinner;
