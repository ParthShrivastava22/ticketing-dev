export interface Order {
  id: string;
  assetId: string;
  title: string;
  price: number; // price at the time of purchase, in minor units
  currency: "USD";
  createdAt: string;
  status: "paid";
}

// globalThis keeps the data across hot reloads in dev.
const g = globalThis as unknown as {
  __mockDb?: { orders: Order[]; sold: Record<string, number> };
};
export const db = (g.__mockDb ??= { orders: [], sold: {} });
