import { motion, AnimatePresence } from "motion/react";
import type { ReactNode } from "react";
import { strings } from "../string";
import { colors } from "../color";

interface CommonDialougeProps {
  sizeType?: "small" | "basic" | "medium" | "large";
  closeDialouge: () => void;
  showDialouge: boolean;
  title?: string;
  children?: ReactNode;
  /** Rendered under the body, right-aligned (usually action buttons). */
  footer?: ReactNode;
}

const widths = {
  small: "lg:w-[25vw]",
  basic: "lg:w-[30vw]",
  medium: "lg:w-[40vw]",
  large: "lg:w-[60vw]",
};

/** Modal window over the whole screen. Content scrolls inside when it is taller than 80vh. */
function CommonDialouge({
  sizeType = "medium",
  closeDialouge,
  showDialouge,
  title = strings.title.en,
  children,
  footer,
}: CommonDialougeProps) {
  return (
    <AnimatePresence>
      {showDialouge && (
        <motion.div
          key="dialouge-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className={`fixed inset-0 z-40 flex items-start justify-center pt-[8vh] px-4 ${colors.dialouge.overlay}`}
        >
          <motion.div
            key="dialouge-window"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            exit={{ scaleY: 0 }}
            transition={{ duration: 0.2 }}
            className={`flex flex-col w-full md:w-[70vw] ${widths[sizeType]} max-h-[84vh] p-4 rounded-2xl border ${colors.dialouge.window}`}
          >
            <div className="flex flex-row items-center">
              <h1 className="text-base font-semibold mt-0.5">{title}</h1>
              <i
                onClick={closeDialouge}
                aria-label={strings.close.en}
                className={`bx bx-x ${colors.dialouge.closeIcon} ml-auto text-xl cursor-pointer`}
              ></i>
            </div>
            {children && (
              <div className="flex-1 overflow-y-auto py-4 px-1">{children}</div>
            )}
            {footer && (
              <div className="flex flex-row justify-end gap-3 pt-2">{footer}</div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export default CommonDialouge;
