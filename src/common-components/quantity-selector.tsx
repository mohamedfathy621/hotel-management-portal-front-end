import IconButton from "./icon-button";
import { strings } from "../string";
import { colors } from "../color";

export interface QuantityOption {
  id: string;
  name: string;
  /** Secondary text, e.g. a price. */
  hint?: string;
}

interface QuantitySelectorProps {
  options: QuantityOption[];
  /** id → quantity (missing = 0). */
  quantities: Record<string, number>;
  onChange: (quantities: Record<string, number>) => void;
  emptyText?: string;
  max?: number;
}

/** List of options with − / + counters (order items, tickets, ...). */
function QuantitySelector({
  options,
  quantities,
  onChange,
  emptyText = strings.noResultsFound.en,
  max = 99,
}: QuantitySelectorProps) {
  const set = (id: string, value: number) => {
    const next = { ...quantities };
    if (value <= 0) delete next[id];
    else next[id] = Math.min(value, max);
    onChange(next);
  };

  if (options.length === 0) {
    return <p className={`text-sm ${colors.dropDown.emptyText}`}>{emptyText}</p>;
  }
  return (
    <div className={`flex flex-col divide-y rounded-xl border ${colors.quantity.container}`}>
      {options.map((option) => {
        const count = quantities[option.id] ?? 0;
        return (
          <div key={option.id} className="flex flex-row items-center gap-3 px-4 py-2">
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm truncate">{option.name}</span>
              {option.hint && <span className={`text-xs ${colors.form.hint}`}>{option.hint}</span>}
            </div>
            <IconButton icon="bx bx-minus" label={strings.decrease.en} onClick={() => set(option.id, count - 1)} disabled={count === 0} />
            <span className={`w-6 text-center text-sm font-semibold ${count ? colors.quantity.active : colors.form.hint}`}>{count}</span>
            <IconButton icon="bx bx-plus" label={strings.increase.en} tone="primary" onClick={() => set(option.id, count + 1)} disabled={count >= max} />
          </div>
        );
      })}
    </div>
  );
}
export default QuantitySelector;
