import Link from "next/link";
import type { Asset } from "../types/asset";
import {
  formatPrice,
  isSoldOut,
  rarityOf,
  remaining,
  RARITY_LABELS,
} from "../lib/asset-utils";

export function RarityBadge({ asset }: { asset: Asset }) {
  const r = rarityOf(asset);
  return (
    <span className={`px-badge px-${r}`}>
      {isSoldOut(asset) ? "Sold out" : RARITY_LABELS[r]}
    </span>
  );
}

// Inventory-style stock: one block per copy up to 10, otherwise 10 blocks scaled.
export function StockBlocks({ asset }: { asset: Asset }) {
  const left = remaining(asset);
  const limit = asset.editionLimit;
  if (left === null || limit === null)
    return <p className="px-muted">Unlimited copies</p>;
  const total = Math.min(limit, 10);
  const filled =
    limit <= 10
      ? left
      : left === 0
        ? 0
        : Math.max(1, Math.round((left / limit) * total));
  return (
    <div>
      <div
        className="px-blocks"
        role="img"
        aria-label={`${left} of ${limit} left`}
      >
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={i < filled ? "px-on" : ""} />
        ))}
      </div>
      <p className="px-muted">
        {left} of {limit} left
      </p>
    </div>
  );
}

const ROW_HEIGHT = 230; // keep in sync with .px-tile height in pixel.css

export function AssetCard({ asset }: { asset: Asset }) {
  const aspect = asset.previewAspect ?? 1.4;
  return (
    <Link
      href={`/assets/${asset.id}`}
      aria-label={`${asset.title} by ${asset.creatorName}, ${formatPrice(asset.price, asset.currency)}`}
      className={`px-tile ${isSoldOut(asset) ? "px-soldout" : ""}`}
      style={{ flex: `${aspect} 1 ${Math.round(aspect * ROW_HEIGHT)}px` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={asset.previewImages[0]}
        alt=""
        className="px-tile-img"
        loading="lazy"
      />
      <RarityBadge asset={asset} />
      <span className="px-price px-tile-price">
        {formatPrice(asset.price, asset.currency)}
      </span>
      <span className="px-tile-info">
        <strong>{asset.title}</strong>
        <span className="px-muted">by {asset.creatorName}</span>
      </span>
    </Link>
  );
}
