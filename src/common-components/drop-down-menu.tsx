import { useState } from "react";
import CommonAnimationWrapper from "./common-animation-wrapper";
import CommonInputField from "./common-input-field";
import { strings } from "../string";
import { colors } from "../color";

export interface DropDownOption {
  id: string;
  name: string;
}

interface DropDownMenuProps {
  choice: DropDownOption | null;
  setChoice: (choice: DropDownOption | null) => void;
  options: DropDownOption[];
  label: string;
  id: string;
  /** Stretch to the parent's width instead of `w-fit`. */
  fullWidth?: boolean;
  disabled?: boolean;
}
function DropDownMenu({
  choice,
  setChoice,
  options,
  label,
  id,
  fullWidth = false,
  disabled = false,
}: DropDownMenuProps) {
  const [showSelect, setShowSelect] = useState<boolean>(false);
  return (
    <div className={fullWidth ? "w-full" : "w-fit"}>
      <CommonInputField
        type="text"
        label={label}
        id={id}
        value={choice ? choice.name : ""}
        setValue={() => {}}
        locked={choice !== null && !disabled}
        disabled={disabled}
        unlock={() => setChoice(null)}
        icon={showSelect ? "bx bx-chevron-up" : "bx bx-chevron-down"}
        onFocus={() => setShowSelect(true)}
        onBlur={() => setShowSelect(false)}
      ></CommonInputField>

      <CommonAnimationWrapper
        scaleOnY={true}
        fade={true}
        condition={showSelect && choice === null && !disabled}
      >
        <div
          onMouseDown={(e) => e.preventDefault()}
          className={`w-full absolute top-1 z-30 border ${colors.dropDown.menu} rounded-xl flex flex-col gap-2 max-h-80 overflow-y-auto overflow-x-hidden`}
        >
          {options && options.length === 0 ? (
            <h1 className={`m-auto ${colors.dropDown.emptyText} my-4`}>{strings.noResultsFound.en}</h1>
          ) : (
            options &&
            options.map((option) => (
              <h1
                key={`${option.name}-${option.id}`}
                className={`text-sm py-3 px-5 ${colors.dropDown.optionHover} cursor-pointer`}
                onClick={(e) => {
                  e.preventDefault();
                  setShowSelect(false);
                  setChoice(option);
                }}
              >
                {option.name}
              </h1>
            ))
          )}
        </div>
      </CommonAnimationWrapper>
    </div>
  );
}

export default DropDownMenu;
