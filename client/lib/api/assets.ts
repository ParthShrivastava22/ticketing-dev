// The ONLY place that knows where data comes from. Later: swap bodies for axios calls.
import type { Asset, Category } from "../../types/asset";
import { MOCK_ASSETS } from "../mock/assets";
import { db, type Order } from "../mock/db";
import { isSoldOut } from "../asset-utils";

export interface AssetFilters {
  category?: Category;
  q?: string;
}

const withSales = (a: Asset): Asset => ({
  ...a,
  soldCount: a.soldCount + (db.sold[a.id] ?? 0),
});

export async function listAssets(f: AssetFilters = {}): Promise<Asset[]> {
  const q = f.q?.trim().toLowerCase();
  return MOCK_ASSETS.filter((a) => a.status === "published")
    .map(withSales)
    .filter((a) => !f.category || a.category === f.category)
    .filter(
      (a) =>
        !q || [a.title, ...(a.tags ?? [])].join(" ").toLowerCase().includes(q),
    )
    .sort((x, y) => y.createdAt.localeCompare(x.createdAt));
}

export async function getAsset(id: string): Promise<Asset | null> {
  const a = MOCK_ASSETS.find((x) => x.id === id && x.status === "published");
  return a ? withSales(a) : null;
}

export async function placeOrder(assetId: string): Promise<Order> {
  const asset = await getAsset(assetId);
  if (!asset) throw new Error("This asset is no longer available.");
  if (isSoldOut(asset)) throw new Error("Sorry, this asset just sold out.");
  const order: Order = {
    id: `ORD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    assetId,
    title: asset.title,
    price: asset.price, // taken from the server's copy, never from the browser
    currency: asset.currency,
    createdAt: new Date().toISOString(),
    status: "paid",
  };
  db.orders.unshift(order);
  db.sold[assetId] = (db.sold[assetId] ?? 0) + 1;
  return order;
}

export async function listOrders(): Promise<Order[]> {
  return [...db.orders];
}
