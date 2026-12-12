"use server";

import { revalidatePath } from "next/cache";
import { placeOrder } from "../lib/api/assets";

export async function purchaseAction(assetId: string) {
  try {
    const order = await placeOrder(assetId);
    revalidatePath("/", "layout"); // refresh stock counts everywhere
    return { ok: true as const, orderId: order.id };
  } catch (e) {
    return {
      ok: false as const,
      error: e instanceof Error ? e.message : "Purchase failed",
    };
  }
}
