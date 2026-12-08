import { useState, type Dispatch, type SetStateAction } from "react";
import CommonAnimationWrapper from "./common-animation-wrapper";
import CommonInputField from "./common-input-field";
import { strings } from "../string";
import { colors } from "../color";

interface DropDownMenuProps {
  choice: { id: string; name: string } | null;
  setChoice: Dispatch<SetStateAction<{ name: string; id: string } | null>>;
  options: { id: string; name: string }[];
  label: string;
  id: string;
}
function DropDownMenu({
  choice,
  setChoice,
  options,
  label,
  id,
}: DropDownMenuProps) {
  const [showSelect, setShowSelect] = useState<boolean>(false);
  return (
    <div className="w-fit">
      <CommonInputField
        type="text"
        label={label}
        id={id}
        value={choice ? choice.name : ""}
        setValue={() => {}}
        locked={choice !== null}
        unlock={() => setChoice(null)}
        icon={showSelect ? "bx bx-chevron-up" : "bx bx-chevron-down"}
        onFocus={() => setShowSelect(true)}
        onBlur={() => setShowSelect(false)}
      ></CommonInputField>

      <CommonAnimationWrapper
        scaleOnY={true}
        fade={true}
        condition={showSelect && choice === null}
      >
        <div
          onMouseDown={(e) => e.preventDefault()}
          className={`w-full absolute top-1 border ${colors.dropDown.menu} rounded-xl flex flex-col gap-2 max-h-80 overflow-y-auto overflow-x-hidden`}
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
                  setShowSelect(true);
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
