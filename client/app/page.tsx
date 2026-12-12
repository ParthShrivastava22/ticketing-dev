import Link from "next/link";
import "./pixel.css";
import { listAssets } from "../lib/api/assets";
import { AssetCard } from "../components/asset-card";
import { CATEGORIES } from "../types/asset";
import { CATEGORY_LABELS } from "../lib/asset-utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const category = CATEGORIES.find((c) => c === sp.category);
  const assets = await listAssets({ category, q: sp.q });

  return (
    <main className="px-app">
      <h1 className="px-h px-title">Pixel asset shop</h1>
      <form className="px-search" action="/">
        {category && <input type="hidden" name="category" value={category} />}
        <Input
          name="q"
          defaultValue={sp.q}
          placeholder="Search tilesets, heroes, icons"
          aria-label="Search assets"
        />
        <Button type="submit">Search</Button>
      </form>

      <nav className="px-chips" aria-label="Categories">
        <Link
          href="/"
          className={buttonVariants({
            variant: !category ? "default" : "outline",
            size: "sm",
          })}
        >
          All
        </Link>
        {CATEGORIES.map((c) => (
          <Link
            key={c}
            href={`/?category=${c}`}
            className={buttonVariants({
              variant: category === c ? "default" : "outline",
              size: "sm",
            })}
          >
            {CATEGORY_LABELS[c]}
          </Link>
        ))}
      </nav>

      {assets.length === 0 ? (
        <p className="px-muted">
          No assets match. Clear the search or pick another category.
        </p>
      ) : (
        <div className="px-rows">
          {assets.map((a) => (
            <AssetCard key={a.id} asset={a} />
          ))}
        </div>
      )}
    </main>
  );
}
