import { useEffect, useState } from "react";
import CommonInputField from "./common-input-field";
import type { Dispatch, SetStateAction } from "react";
import CommonAnimationWrapper from "./common-animation-wrapper";
import { strings } from "../string";
import { colors } from "../color";

interface commonSearchBarProps {
  searchFunction: (search: string) => Promise<{ name: string; id: string }[]>;
  label: string;
  minimumSearchLength?: number;
}

type SearchBarProps = commonSearchBarProps &
  (
    | {
        type: "Select";
        choice: { name: string; id: string } | null;
        setChoice: Dispatch<
          SetStateAction<{ name: string; id: string } | null>
        >;
      }
    | {
        type: "Auto";
        choice: string;
        setChoice: Dispatch<SetStateAction<string>>;
      }
  );

function SearchBar({
  searchFunction,
  setChoice,
  choice,
  label,
  type,
  minimumSearchLength = 3,
}: SearchBarProps) {
  const [value, setValue] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [results, SetResults] = useState<{ name: string; id: string }[] | null>(
    null,
  );

  useEffect(() => {
    let timer: number | undefined = undefined;
    async function debounceSelect() {
      if (value && value.length >= minimumSearchLength) {
        setLoading(true);
        timer = setTimeout(async () => {
          try {
            const response = await searchFunction(value);
            SetResults(response);
          } catch {
            console.log("sorry");
          } finally {
            setLoading(false);
          }
        }, 1000);
      }
    }

    async function debounceAuto() {
      if (
        value &&
        value.length >= minimumSearchLength &&
        type === "Auto" &&
        value != choice
      ) {
        setLoading(true);
        timer = setTimeout(async () => {
          try {
            setChoice(value);
          } catch {
            console.log("sorry");
          } finally {
            setLoading(false);
          }
        }, 1000);
      }
      clearTimeout(timer);
    }

    if (type === "Auto") {
      void debounceAuto();
    } else {
      void debounceSelect();
    }

    if (timer) {
      return () => clearTimeout(timer);
    }
  }, [value, searchFunction]);

  return (
    <>
      <CommonInputField
        type="text"
        value={choice && type === "Select" ? choice.name : value}
        setValue={setValue}
        label={label}
        id={"search"}
        loading={loading}
        icon="bx bx-search"
        locked={choice !== null}
        unlock={() => {
          if (type === "Auto") {
            setChoice("");
          } else {
            setChoice(null);
          }
        }}
      ></CommonInputField>
      {type === "Select" && (
        <CommonAnimationWrapper
          scaleOnY={true}
          fade={true}
          condition={
            !loading && value.length >= 3 && results !== null && choice === null
          }
        >
          <div className={`w-full absolute top-1 border ${colors.dropDown.menu} rounded-xl flex flex-col gap-2 max-h-80 overflow-y-auto overflow-x-hidden`}>
            {results && results.length === 0 ? (
              <h1 className={`m-auto ${colors.dropDown.emptyText} my-4`}>
                {strings.noResultsFound.en}
              </h1>
            ) : (
              results &&
              results.map((result) => (
                <h1
                  key={`${result.name}-${result.id}`}
                  className={`text-sm py-3 px-5 ${colors.dropDown.optionHover} cursor-pointer`}
                  onClick={() => setChoice(result)}
                >
                  {result.name}
                </h1>
              ))
            )}
          </div>
        </CommonAnimationWrapper>
      )}
    </>
  );
}
export default SearchBar;
