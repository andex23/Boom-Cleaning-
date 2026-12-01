import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { bundles } from "../catalog";
import styles from "../shop.module.css";
import { DeliveryForm } from "./DeliveryForm";

export const metadata = { title: "Delivery details | BOOM Shop" };

export default async function DeliveryPage({ searchParams }: { searchParams: Promise<{ quantity?: string }> }) {
  const { quantity } = await searchParams;
  const bundle = bundles.find((item) => String(item.quantity) === quantity);
  if (!bundle) redirect("/shop");

  return <>
    <SiteHeader />
    <main className={styles.delivery}>
      <Link href="/shop">← Back to shop</Link>
      <h1>Delivery details</h1>
      <DeliveryForm quantity={bundle.quantity} price={bundle.price} />
    </main>
    <SiteFooter />
  </>;
}
