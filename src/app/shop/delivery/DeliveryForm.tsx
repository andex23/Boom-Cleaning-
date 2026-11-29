"use client";

import { useRef, useState, type FormEvent } from "react";
import { deliveryAreas, formatPrice } from "../catalog";
import { AreaPicker } from "./AreaPicker";
import styles from "../shop.module.css";

export function DeliveryForm({ quantity, price }: { quantity: number; price: number }) {
  const [areaName, setAreaName] = useState("");
  const [areaMissing, setAreaMissing] = useState(false);
  const area = deliveryAreas.find(item => item.name === areaName);
  const [method, setMethod] = useState("online");
  const requestId = useRef("");
  const [confirmation, setConfirmation] = useState<{ reference: string; total: number }>();
  const total = area ? price + area.fee : undefined;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!area) {
      setAreaMissing(true);
      event.currentTarget.querySelector<HTMLButtonElement>("#delivery-area")?.focus();
      return;
    }
    const body = new FormData(event.currentTarget);
    requestId.current ||= crypto.randomUUID();
    body.set("requestId", requestId.current);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/shop/checkout", { method: "POST", body });
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (result.url) window.location.assign(result.url);
      else {
        setConfirmation(result);
        window.scrollTo({ top: 0 });
      }
    } catch {
      setError("Checkout could not start. Check your details and try again.");
      setBusy(false);
    }
  }

  if (confirmation) return <section role="status" className={styles.summary}>
    <h2>Order placed</h2>
    <p>Pay {formatPrice(confirmation.total)} when your order arrives. This includes your paste and delivery.</p>
    <p>Order reference: <strong>{confirmation.reference}</strong></p>
  </section>;

  return <form method="post" action="/shop/checkout" onSubmit={submit} className={styles.fields}>
    <input type="hidden" name="quantity" value={quantity} />
    <label>Full name<input name="name" autoComplete="name" required maxLength={100} /></label>
    <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
    <label>Phone number<input name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={25} /></label>
    <AreaPicker value={areaName} invalid={areaMissing} onChange={name => {
      setAreaName(name);
      setAreaMissing(false);
    }} />
    <label>Street address<input name="address" autoComplete="street-address" placeholder="House number, street and area" required maxLength={250} /></label>
    <label>City or town<input name="city" autoComplete="address-level2" required maxLength={100} /></label>
    <label>State or FCT<input name="state" autoComplete="address-level1" required maxLength={100} /></label>
    <label>Delivery instructions (optional)<textarea name="instructions" placeholder="Landmark or directions for the rider" rows={2} maxLength={300} /></label>
    <section className={styles.summary} aria-labelledby="summary-heading">
      <h2 id="summary-heading">Order summary</h2>
      <dl aria-live="polite" aria-atomic="true">
        <div><dt>Paste</dt><dd>{formatPrice(price)}</dd></div>
        <div><dt>Delivery</dt><dd>{area ? formatPrice(area.fee) : "Select an area"}</dd></div>
        <div className={styles.total}><dt>Order total</dt><dd>{area ? formatPrice(price + area.fee) : "—"}</dd></div>
      </dl>
    </section>
    <fieldset className={styles.methods}>
      <legend>Payment method</legend>
      <label><input type="radio" name="method" value="online" checked={method === "online"} onChange={() => setMethod("online")} />Pay online</label>
      <label><input type="radio" name="method" value="delivery" checked={method === "delivery"} onChange={() => setMethod("delivery")} />Pay on delivery</label>
    </fieldset>
    {method === "delivery" && total && <p>Pay {formatPrice(total)} on arrival. Nothing is due now.</p>}
    {error && <p role="alert">{error}</p>}
    <button type="submit" disabled={busy}>{busy ? "Processing…" : method === "delivery" ? "Place order" : total ? `Pay ${formatPrice(total)} online` : "Pay online"}</button>
  </form>;
}
