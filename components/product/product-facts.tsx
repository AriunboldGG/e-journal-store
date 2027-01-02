import Link from "next/link";
import { Price } from "@/components/product/price";
import { stockLabel, stockState, type Product } from "@/lib/data/types";
import { cx } from "@/lib/format";

const tile = "min-w-0 rounded-[16px] border p-4";
const value = "tnum mt-1 text-lg font-semibold [overflow-wrap:anywhere]";

/** The same fields the Цахим дэвтэр admin app lists, minus the shop's private ones. */
export function ProductFacts({ product }: { product: Product }) {
  const state = stockState(product.stock);
  return (
    <dl className="mt-7 grid grid-cols-2 gap-3">
      <div className={cx(tile, "border-line")}>
        <dt className="text-sm text-muted">Үнэ</dt>
        <dd className="mt-1">
          <Price price={product.price} />
        </dd>
      </div>
      <div className={cx(tile, "border-line")}>
        <dt className="text-sm text-muted">Нийт үлдэгдэл</dt>
        <dd className={value}>
          {product.stock}ш
          <span className={cx("block text-sm font-medium", state === "in" ? "text-muted" : state === "low" ? "text-warn" : "text-danger")}>
            {stockLabel[state]}
          </span>
        </dd>
      </div>
      {product.code ? (
        <div className={cx(tile, "border-line")}>
          <dt className="text-sm text-muted">Код</dt>
          <dd className={value}>{product.code}</dd>
        </div>
      ) : null}
      <div className={cx(tile, "border-line")}>
        <dt className="text-sm text-muted">Ангилал</dt>
        <dd className={value}>
          <Link href={`/products?category=${product.category_slug}`} className="hover:text-primary-text">
            {product.category_name}
          </Link>
        </dd>
      </div>
    </dl>
  );
}
