import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import type { Dispatch, SetStateAction } from "react";
import { colors } from "../color";

interface BaseCommonInputFieldProps {
  label: string;
  placeHolder?: string;
  id: string;
  icon?: string;
  loading?: boolean;
  locked?: boolean;
  unlock?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  disabled?: boolean;
}

type CommonInputFieldProps = BaseCommonInputFieldProps &
  (
    | {
        type: "text" | "text-box" | "password";
        value: string;
        setValue: Dispatch<SetStateAction<string>>;
      }
    | {
        type: "number";
        value: number;
        setValue: Dispatch<SetStateAction<number>>;
      }
    | {
        type: "date";
        value: Date | null;
        setValue: Dispatch<SetStateAction<Date | null>>;
        /** Also pick a time (format dd/MM/yyyy HH:mm). */
        withTime?: boolean;
      }
    | {
        type: "check";
        value: boolean;
        setValue: Dispatch<SetStateAction<boolean>>;
      }
  );
function CommonInputField(props: CommonInputFieldProps) {
  const {
    value,
    setValue,
    type,
    label,
    placeHolder,
    id,
    icon,
    loading,
    locked,
    disabled = false,
    onBlur,
    onFocus,
    unlock,
  } = props;
  const withTime = props.type === "date" && props.withTime;
  const inputLabel = <label htmlFor={id}>{label}</label>;

  const datePicker = (
    <DatePicker
      id={id}
      selected={value as Date | null}
      onChange={(date: Date | null) =>
        (setValue as (value: React.SetStateAction<Date | null>) => void)(date)
      }
      placeholderText={placeHolder}
      dateFormat={withTime ? "dd/MM/yyyy HH:mm" : "dd/MM/yyyy"}
      showTimeSelect={withTime}
      timeFormat="HH:mm"
      disabled={disabled}
      className={`w-full rounded-xl border-2 ${colors.input.border} ${colors.input.background} p-2 outline-none ${colors.input.focus}`}
      wrapperClassName="w-full"
      isClearable={!disabled}
    />
  );

  const checkBox = (
    <label className="flex items-center gap-3 cursor-pointer w-fit">
      <input
        id={id}
        type="checkbox"
        checked={value as boolean}
        disabled={disabled}
        onChange={(e) =>
          (setValue as (value: React.SetStateAction<boolean>) => void)(
            e.target.checked,
          )
        }
        className="peer sr-only"
      />

      <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${colors.input.checkbox} transition-colors`}>
        {value && (
          <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5">
            <path
              d="M5 12.5L10 17L19 7"
              stroke={colors.input.checkMarkStroke}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>

      <span className="text-sm">{label}</span>
    </label>
  );

  const textBox = (
    <textarea
      id={id}
      placeholder={placeHolder}
      value={value as string}
      disabled={disabled}
      onChange={(e) =>
        (setValue as (value: React.SetStateAction<string>) => void)(
          e.target.value,
        )
      }
      rows={4}
      className={`w-full resize-y rounded-xl border-2 ${colors.input.border} ${colors.input.background} p-3 outline-none transition-colors ${colors.input.focus}`}
    />
  );

  const plainInput = (
    <input
      id={id}
      type={type as "text" | "number" | "password"}
      placeholder={placeHolder}
      value={value as string | number}
      disabled={locked || disabled}
      onChange={(e) =>
        type === "number"
          ? (setValue as (value: React.SetStateAction<number>) => void)(
              e.target.value === "" ? 0 : Number(e.target.value),
            )
          : (setValue as (value: React.SetStateAction<string>) => void)(
              e.target.value,
            )
      }
      onFocus={onFocus}
      onBlur={onBlur}
      autoComplete="off"
      className={`w-full ${locked || disabled ? `${colors.input.lockedBackground} border-0` : `${colors.input.background} border-2`} p-2 rounded-xl ${colors.input.border} outline-none ${colors.input.focusWithin} transition-colors`}
    ></input>
  );

  if (type === "check") {
    return checkBox;
  } else {
    return (
      <div className="flex flex-col gap-2 w-full">
        {inputLabel}
        <div className="relative inline-block w-full">
          {type === "date"
            ? datePicker
            : type === "text-box"
              ? textBox
              : plainInput}

          {loading && (
            <div className={`w-4 h-4 border-4 ${colors.spinner.track} ${colors.spinner.indicator} rounded-full animate-spin absolute right-3 top-1/2 -translate-y-1/2 ${colors.spinner.text} pointer-events-none`} />
          )}
          {icon && !loading && !locked && (
            <i
              className={`${icon} absolute right-3 top-1/2 -translate-y-1/2 ${colors.input.icon} pointer-events-none`}
            />
          )}
          {locked && (
            <i
              onClick={unlock}
              className={`bx bx-x absolute text-2xl font-bold right-3 top-1/2 -translate-y-1/2 ${colors.input.icon} cursor-pointer`}
            />
          )}
        </div>
      </div>
    );
  }
}
export default CommonInputField;
