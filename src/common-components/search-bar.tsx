import { useEffect, useRef, useState, type SetStateAction } from "react";
import CommonInputField from "./common-input-field";
import CommonAnimationWrapper from "./common-animation-wrapper";
import { strings } from "../string";
import { colors } from "../color";

export interface SearchResult {
  name: string;
  id: string;
}

interface commonSearchBarProps {
  searchFunction: (search: string) => Promise<SearchResult[]>;
  label: string;
  minimumSearchLength?: number;
  /** Input id; give each SearchBar on a page its own. Default "search". */
  id?: string;
  placeHolder?: string;
  /** Debounce delay in ms. Default 600. */
  debounceMs?: number;
}

type SearchBarProps = commonSearchBarProps &
  (
    | {
        /** Pick one result: the field locks on the choice until ✕ is clicked. */
        type: "Select";
        choice: SearchResult | null;
        setChoice: (choice: SearchResult | null) => void;
      }
    | {
        /** Free-text search: `setChoice` receives the debounced text (e.g. a list filter). */
        type: "Auto";
        choice: string;
        setChoice: (choice: string) => void;
      }
  );

function SearchBar(props: SearchBarProps) {
  const {
    searchFunction,
    label,
    minimumSearchLength = 3,
    id = "search",
    placeHolder,
    debounceMs = 600,
  } = props;
  const [value, setValue] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<SearchResult[] | null>(null);

  // Latest props in a ref so the debounce effect only re-runs when the text changes.
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const current = latest.current;
    if (current.type === "Auto") {
      if (value === current.choice) return;
      if (value.length > 0 && value.length < minimumSearchLength) return;
      const timer = setTimeout(() => {
        (latest.current.setChoice as (choice: string) => void)(value);
      }, debounceMs);
      return () => clearTimeout(timer);
    }

    if (value.length < minimumSearchLength) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const response = await searchFunction(value);
        if (!cancelled) setResults(response);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, debounceMs);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value, searchFunction, minimumSearchLength, debounceMs]);

  // Loading starts as soon as the text is long enough; the effect ends it.
  const handleChange = (action: SetStateAction<string>) => {
    const text = typeof action === "function" ? action(value) : action;
    setValue(text);
    setLoading(props.type === "Select" && text.length >= minimumSearchLength);
  };

  if (props.type === "Auto") {
    return (
      <CommonInputField
        type="text"
        value={value}
        setValue={setValue}
        label={label}
        id={id}
        placeHolder={placeHolder}
        icon="bx bx-search"
      ></CommonInputField>
    );
  }

  const { choice, setChoice } = props;
  return (
    <>
      <CommonInputField
        type="text"
        value={choice ? choice.name : value}
        setValue={handleChange}
        label={label}
        id={id}
        placeHolder={placeHolder}
        loading={loading}
        icon="bx bx-search"
        locked={choice !== null}
        unlock={() => setChoice(null)}
      ></CommonInputField>
      <CommonAnimationWrapper
        scaleOnY={true}
        fade={true}
        condition={
          !loading &&
          value.length >= minimumSearchLength &&
          results !== null &&
          choice === null
        }
      >
        <div className={`w-full absolute top-1 z-30 border ${colors.dropDown.menu} rounded-xl flex flex-col gap-2 max-h-80 overflow-y-auto overflow-x-hidden`}>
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
    </>
  );
}
export default SearchBar;
