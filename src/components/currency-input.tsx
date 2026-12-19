import { useCallback, useId, useRef, type ChangeEvent, type ClipboardEvent, type ComponentProps } from "react";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { supportedCurrencies } from "@/config/currencies";

type CurrencyInputProps = Omit<ComponentProps<"input">,
  "type" | "inputMode" | "value" | "defaultValue" | "onChange" | "onPaste"> & {
    currencyCode?: string;
    currency?: { code: string; name: string; symbol: string; decimalPlaces: number };
    allowNegative?: boolean;
    value: string;
    onValueChange: (value: string) => void;
  };

function formatAmount(value: string, separator: string, decimalSeparator: string) {
  const [whole, fraction] = value.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  return fraction === undefined ? grouped : `${grouped}${decimalSeparator}${fraction}`;
}

export function CurrencyInput({
  currencyCode, currency: savedCurrency, allowNegative = false, value, onValueChange,
  disabled, "aria-describedby": describedBy, ...props
}: CurrencyInputProps) {
  const currencyDescriptionId = useId();
  const hadSelection = useRef(false);
  const trackSelection = useCallback((group: HTMLDivElement | null) => {
    if (!group) return;
    // Read the selection before the browser applies a deletion.
    function rememberSelection({ target }: Event) {
      hadSelection.current = target instanceof HTMLInputElement && target.selectionStart !== target.selectionEnd;
    }
    group.addEventListener("beforeinput", rememberSelection);
    return () => group.removeEventListener("beforeinput", rememberSelection);
  }, []);
  const currency = savedCurrency ?? supportedCurrencies.find(({ code }) => code === currencyCode);
  const separator = currency?.code === "IDR" ? "." : ",";
  const decimalSeparator = separator === "." ? "," : ".";
  const decimalPlaces = currency?.decimalPlaces ?? 0;
  const fractionPattern = decimalPlaces ? `(?:\\.\\d{0,${decimalPlaces}})?` : "";
  const amountPattern = new RegExp(`^${allowNegative ? "-?" : ""}\\d*${fractionPattern}$`);
  const displayAmount = currency ? formatAmount(value, separator, decimalSeparator) : "";

  function applyEdit(input: HTMLInputElement, nextValue: string, offset: number) {
    const valid = amountPattern.test(nextValue);
    const formatted = valid ? formatAmount(nextValue, separator, decimalSeparator) : displayAmount;
    let caret = 0;
    // Track the caret by amount characters so regrouping can move separators freely.
    while (caret < formatted.length && offset > 0) {
      if (formatted[caret] !== separator) offset--;
      caret++;
    }

    if (input.value !== formatted) input.value = formatted;
    input.setSelectionRange(caret, caret);
    if (valid && nextValue !== value) onValueChange(nextValue);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const nativeEvent = event.nativeEvent as InputEvent;
    const caret = input.selectionStart ?? input.value.length;
    let offset = input.value.slice(0, caret).replaceAll(separator, "").length;
    let nextValue = input.value.replaceAll(separator, "").replace(decimalSeparator, ".");

    if (nativeEvent.inputType === "insertText" && nativeEvent.data?.includes(separator)
      && (nativeEvent.data === separator || input.value !== formatAmount(nextValue, separator, decimalSeparator))) {
      applyEdit(input, value, offset);
      return;
    }

    // If the browser removed a separator alone, delete the adjacent digit.
    if (!hadSelection.current && nextValue === value && input.value.length === displayAmount.length - 1) {
      const backward = nativeEvent.inputType === "deleteContentBackward";
      if (backward || nativeEvent.inputType === "deleteContentForward") {
        const digit = backward ? offset - 1 : offset;
        nextValue = value.slice(0, digit) + value.slice(digit + 1);
        offset = digit;
      }
    }

    applyEdit(input, nextValue, offset);
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    if (props.readOnly) return;
    const pasted = event.clipboardData.getData("text").trim();
    const amount = pasted.replaceAll(separator, "").replace(decimalSeparator, ".");
    if (!amount || !amountPattern.test(amount)) return;
    if (amount !== pasted && formatAmount(amount, separator, decimalSeparator) !== pasted) return;

    const input = event.currentTarget;
    const start = displayAmount.slice(0, input.selectionStart ?? displayAmount.length).replaceAll(separator, "").length;
    const end = displayAmount.slice(0, input.selectionEnd ?? displayAmount.length).replaceAll(separator, "").length;
    const nextValue = value.slice(0, start) + amount + value.slice(end);
    if (amountPattern.test(nextValue)) applyEdit(input, nextValue, start + amount.length);
  }

  return (
    <InputGroup ref={trackSelection} className="min-h-12 rounded-none">
      {currency && (
        <InputGroupAddon className="self-stretch border-r border-ink/20 px-3">
          <InputGroupText aria-hidden="true" className="text-ink">{currency.symbol}</InputGroupText>
          <span id={currencyDescriptionId} className="sr-only">{currency.name}</span>
        </InputGroupAddon>
      )}
      <InputGroupInput
        {...props}
        className={`min-w-0 font-numeric text-right tabular-nums ${props.className ?? ""}`}
        type="text"
        inputMode={allowNegative ? "text" : decimalPlaces ? "decimal" : "numeric"}
        value={displayAmount}
        disabled={disabled || !currency}
        aria-describedby={[describedBy, currency && currencyDescriptionId].filter(Boolean).join(" ") || undefined}
        onChange={handleChange}
        onPaste={handlePaste}
      />
    </InputGroup>
  );
}
