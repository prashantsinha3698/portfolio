"use client";

import { useCallback, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type Ref } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value"> & {
  value: string;
  ref?: Ref<HTMLInputElement>;
};

/**
 * A text input with a solid block cursor, like a real terminal.
 * The native caret is hidden; an overlay draws a block over the character at the caret
 * (or a space at the end), inverted. It blinks when idle, holds steady while typing,
 * turns into an outline when the input loses focus, and hides while text is selected.
 */
export default function BlockCaretInput({ value, placeholder, className, ref, onFocus, onBlur, onSelect, onKeyUp, ...rest }: Props) {
  const inner = useRef<HTMLInputElement | null>(null);
  const mirror = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState(value.length);
  const [hasSelection, setHasSelection] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tick, setTick] = useState(0); // remounts the block so its blink restarts after each change

  const setRefs = useCallback(
    (el: HTMLInputElement | null) => {
      inner.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) (ref as { current: HTMLInputElement | null }).current = el;
    },
    [ref],
  );

  const sync = useCallback(() => {
    const el = inner.current;
    if (!el) return;
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? start;
    setPos(start);
    setHasSelection(start !== end);
    setTick((n) => n + 1);
    if (mirror.current) mirror.current.scrollLeft = el.scrollLeft;
  }, []);

  // Value set from outside (history, Tab completion, clearing): re-read the caret after the browser moves it.
  useLayoutEffect(() => {
    sync();
  }, [value, sync]);

  return (
    <span className={`bc${className ? ` ${className}` : ""}`}>
      <input
        {...rest}
        ref={setRefs}
        value={value}
        onSelect={(e) => {
          sync();
          onSelect?.(e);
        }}
        onKeyUp={(e) => {
          sync();
          onKeyUp?.(e);
        }}
        onFocus={(e) => {
          setFocused(true);
          sync();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        onScroll={sync}
      />
      <span className="bc-mirror" ref={mirror} aria-hidden="true">
        <span className="bc-before">{value.slice(0, pos)}</span>
        {!hasSelection && (
          <span key={tick} className="bc-block" data-idle={focused ? undefined : ""}>
            {value[pos] ?? " "}
          </span>
        )}
        {!value && placeholder && <span className="bc-ph">{placeholder}</span>}
      </span>
    </span>
  );
}
