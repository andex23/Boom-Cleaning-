"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { deliveryAreas, formatPrice } from "../catalog";
import { AreaPicker } from "./AreaPicker";
import styles from "../shop.module.css";

export function DeliveryForm({ quantity, price }: { quantity: number; price: number }) {
  const [areaName, setAreaName] = useState("");
  const [areaMissing, setAreaMissing] = useState(false);
  const area = deliveryAreas.find(item => item.name === areaName);
  const total = area ? price + area.fee : undefined;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!area) {
      setAreaMissing(true);
      event.currentTarget.querySelector<HTMLInputElement>("#delivery-area")?.focus();
      return;
    }
    const body = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/shop/checkout", { method: "POST", body });
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (!result.url) throw new Error();
      window.location.assign(result.url);
    } catch {
      setError("Checkout could not start. Check your details and try again.");
      setBusy(false);
    }
  }

  return <form method="post" action="/shop/checkout" onSubmit={submit} className={styles.fields}>
    <input type="hidden" name="method" value="online" />
    <input type="hidden" name="quantity" value={quantity} />
    <div className={styles.detailsPanel}>
      <section aria-labelledby="address-heading">
        <h2 id="address-heading">Delivery address</h2>
        <AreaPicker value={areaName} invalid={areaMissing} onChange={name => {
          setAreaName(name);
          setAreaMissing(false);
        }} />
        <label>Street address<input name="address" autoComplete="street-address" placeholder="House number, street and area" required maxLength={250} /></label>
        <div className={styles.addressPair}>
          <label>City or town<input name="city" autoComplete="address-level2" required maxLength={100} /></label>
          <label>State or FCT<input name="state" autoComplete="address-level1" defaultValue="FCT" required maxLength={100} /></label>
        </div>
        <details className={styles.instructions}>
          <summary>Add delivery instructions (optional)</summary>
          <label>Directions for the rider<textarea name="instructions" placeholder="Nearby landmark or gate number" rows={2} maxLength={300} /></label>
        </details>
      </section>
      <section aria-labelledby="contact-heading">
        <h2 id="contact-heading">Contact details</h2>
        <label>Full name<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" required minLength={7} maxLength={25} /></label>
      </section>
    </div>
    <section className={styles.summary} aria-labelledby="summary-heading">
      <h2 id="summary-heading">Order summary</h2>
      <div className={styles.bundlePreview}>
        <Image src="/images/boom-cleaning-paste.jpg" width={80} height={80} alt="" />
        <div><strong>Boom Paste</strong>
          <p>{quantity} {quantity === 1 ? "tub" : "tubs"} · 500 g each</p>
          <Link href="/shop">Change bundle</Link>
        </div>
      </div>
      <dl aria-live="polite" aria-atomic="true">
        <div><dt>Subtotal</dt><dd>{formatPrice(price)}</dd></div>
        <div><dt>Delivery</dt><dd>{area ? formatPrice(area.fee) : "Select an area"}</dd></div>
        <div className={styles.total}><dt>Order total</dt><dd>{total ? formatPrice(total) : "—"}</dd></div>
      </dl>
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={busy} aria-busy={busy}>{busy ? "Processing…" : "Pay"}</button>
    </section>
  </form>;
}
