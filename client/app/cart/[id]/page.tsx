import Link from "next/link";
import { notFound } from "next/navigation";
import { getAsset } from "../../../lib/api/assets";
import { OrderSummary, Steps } from "../../../components/order-summary";
import { isSoldOut } from "../../../lib/asset-utils";

export default async function CartPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const asset = await getAsset((await params).id);
  if (!asset) notFound();

  return (
    <main className="px-app">
      <Steps current={1} />
      <h1 className="px-h px-title">Your cart</h1>
      <section className="px-panel" style={{ maxWidth: 720 }}>
        <OrderSummary asset={asset} />
        {isSoldOut(asset) ? (
          <p className="px-err" style={{ marginTop: "1rem" }}>
            This asset has sold out and can no longer be purchased.
          </p>
        ) : (
          <div className="px-actions">
            <Link href={`/checkout/${asset.id}`} className="px-btn">
              Continue to payment
            </Link>
            <Link href={`/assets/${asset.id}`} className="px-btn px-btn-ghost">
              Remove
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
