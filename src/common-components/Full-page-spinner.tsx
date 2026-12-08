import { colors } from "../color";

function FullPageSpinner() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center">
      <div className={`h-[25vh] aspect-square border-8 ${colors.spinner.track} ${colors.spinner.indicator} border-t-9 rounded-full animate-spin -translate-y-1/2 ${colors.spinner.text} pointer-events-none`} />
    </div>
  );
}

export default FullPageSpinner;
