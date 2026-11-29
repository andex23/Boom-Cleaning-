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
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase().replace("gwarimpa", "gwarinpa");
  const options = deliveryAreas.filter(area => area.name.toLowerCase().includes(term) || area.name === "Other locations");
  const selected = deliveryAreas.findIndex(area => area.name === value);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  useEffect(() => {
    if (open) root.current?.querySelector(`#area-option-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function expand() {
    setQuery("");
    setActive(Math.max(0, selected));
    setOpen(true);
  }

  function choose(index: number) {
    onChange(options[index].name);
    setOpen(false);
  }

  function navigate(event: KeyboardEvent<HTMLInputElement>) {
    const last = options.length - 1;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        if (!open) expand();
        else setActive(index => Math.min(last, Math.max(0, index + (event.key === "ArrowDown" ? 1 : -1))));
        break;
      case "Enter":
        event.preventDefault();
        if (open) choose(active);
        else expand();
        break;
      case "Escape":
        setOpen(false);
        break;

    }
  }

  return <div ref={root} className={styles.picker}>
    <label htmlFor="delivery-area">Delivery area</label>
    <input type="hidden" name="deliveryArea" value={value} />
    <div className={styles.areaInput}>
      <input id="delivery-area" type="text" role="combobox" autoComplete="off"
        placeholder={open ? "Search Abuja areas" : "Choose your area"}
        value={open ? query : value} aria-autocomplete="list" aria-controls="area-options"
        aria-expanded={open} aria-required="true" aria-invalid={invalid}
        aria-describedby={invalid ? "area-error" : undefined}
        aria-activedescendant={open ? `area-option-${active}` : undefined}
        onFocus={expand} onClick={() => { if (!open) expand(); }}
        onChange={event => { setQuery(event.target.value); setActive(0); setOpen(true); }}
        onBlur={() => setOpen(false)} onKeyDown={navigate} />
      {!open && selected >= 0 && <strong>{formatPrice(deliveryAreas[selected].fee)}</strong>}
      <Icon name="chevronRight" />
    </div>
    <ul id="area-options" role="listbox" aria-label="Delivery area" hidden={!open}>
      {options.map((area, index) => <li key={area.name} id={`area-option-${index}`}
        role="option" aria-selected={area.name === value} data-active={active === index}
        onMouseDown={event => event.preventDefault()} onClick={() => choose(index)}>
        <span className={styles.mark}>{area.name === value && <Icon name="check" />}</span>
        <span>{area.name}</span><strong>{formatPrice(area.fee)}</strong>
      </li>)}
    </ul>
    {invalid && <span id="area-error" role="alert">Choose the area for your delivery address.</span>}
  </div>;
}
