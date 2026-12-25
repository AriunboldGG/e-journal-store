import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[1200px] flex-col items-start px-5 py-16 sm:px-8 sm:py-24">
      <p className="tnum font-display text-7xl font-medium tracking-[-0.04em] text-accent sm:text-8xl">404</p>
      <h1 className="mt-6 font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">Хуудас олдсонгүй</h1>
      <span className="double-rule mt-6" aria-hidden />
      <p className="mt-6 max-w-md text-muted">Таны хайсан хуудас устсан эсвэл хаяг буруу байж магадгүй.</p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Link href="/products" className="btn btn-primary">
          Бүтээгдэхүүн үзэх
        </Link>
        <Link href="/" className="btn btn-secondary">
          Нүүр хуудас
        </Link>
      </div>
    </div>
  );
}
