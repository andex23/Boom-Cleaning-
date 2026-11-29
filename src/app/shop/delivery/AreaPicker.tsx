"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/brand/Icon";
import { deliveryAreas, formatPrice } from "../catalog";
import styles from "../shop.module.css";

export function AreaPicker({ value, onChange, invalid }: {
  value: string; onChange: (name: string) => void; invalid: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const selected = deliveryAreas.findIndex(area => area.name === value);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  function expand() {
    setActive(Math.max(0, selected));
    setOpen(true);
  }

  function choose(index: number) {
    onChange(deliveryAreas[index].name);
    setOpen(false);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>) {
    const last = deliveryAreas.length - 1;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        if (!open) expand();
        else setActive(index => Math.min(last, Math.max(0, index + (event.key === "ArrowDown" ? 1 : -1))));
        break;
      case "Home":
      case "End":
        event.preventDefault();
        setOpen(true);
        setActive(event.key === "Home" ? 0 : last);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (open) choose(active);
        else expand();
        break;
      case "Escape":
        setOpen(false);
        break;
      default:
        if (/^[a-z]$/i.test(event.key)) {
          const index = deliveryAreas.findIndex(area => area.name.toLowerCase().startsWith(event.key.toLowerCase()));
          if (index >= 0) { setOpen(true); setActive(index); }
        }
    }
  }

  return <div ref={root} className={styles.picker}>
    <label htmlFor="delivery-area">Delivery area</label>
    <input type="hidden" name="deliveryArea" value={value} />
    <button id="delivery-area" type="button" role="combobox" aria-controls="area-options"
      aria-expanded={open} aria-required="true" aria-invalid={invalid}
      aria-describedby={invalid ? "area-error" : undefined}
      aria-activedescendant={open ? `area-option-${active}` : undefined}
      onClick={() => open ? setOpen(false) : expand()} onBlur={() => setOpen(false)} onKeyDown={navigate}>
      <span>{value || "Choose your area"}</span>
      {selected >= 0 && <strong>{formatPrice(deliveryAreas[selected].fee)}</strong>}
      <Icon name="chevronRight" />
    </button>
    <ul id="area-options" role="listbox" aria-label="Delivery area" hidden={!open}>
      {deliveryAreas.map((area, index) => <li key={area.name} id={`area-option-${index}`}
        role="option" aria-selected={selected === index} data-active={active === index}
        onMouseDown={event => event.preventDefault()} onPointerMove={() => setActive(index)} onClick={() => choose(index)}>
        <span className={styles.mark}>{selected === index && <Icon name="check" />}</span>
        <span>{area.name}</span><strong>{formatPrice(area.fee)}</strong>
      </li>)}
    </ul>
    {invalid && <span id="area-error" role="alert">Choose the area for your delivery address.</span>}
  </div>;
}
