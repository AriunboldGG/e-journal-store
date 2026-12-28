import {
  Banknote,
  CalendarDays,
  CalendarSearch,
  ChartColumn,
  ChartNoAxesCombined,
  ChevronLeft,
  Download,
  HandCoins,
  House,
  Package,
  Share2,
  ShoppingCart,
  TrendingUp,
  Undo2,
  User,
  Wallet,
  WalletCards,
} from "lucide-react";
import { cx } from "@/lib/format";
import { Reveal } from "./reveal";

/*
 * The app's financial report screen, drawn from a screenshot of the real app.
 * The figures are the sample ones in that screenshot. The colours are the app's
 * own and stay light in both site themes, as a phone screen would.
 */
const rows = [
  { label: "Нийт орлого", value: "1,147,500 ₮", icon: TrendingUp, tile: "bg-[#def3e9] text-[#15895a]" },
  { label: "Буцаалт", value: "475,000 ₮", icon: Undo2, tile: "bg-[#e3eefc] text-[#3b76d9]", tone: "text-[#d9534f]" },
  { label: "Цэвэр борлуулалт", value: "672,500 ₮", icon: Banknote, tile: "bg-[#dcf2ee] text-[#128a7a]" },
  { label: "Авлага", value: "150,000 ₮", icon: WalletCards, tile: "bg-[#fce9d8] text-[#1c1f1e]" },
  { label: "Нийт зарлага", value: "100,000 ₮", icon: Wallet, tile: "bg-[#fbe4e4] text-[#d9534f]", tone: "text-[#d9534f]" },
  { label: "Өглөг", note: "Төлсөн: 0 ₮", value: "0 ₮", icon: HandCoins, tile: "bg-[#ece6fa] text-[#6b4fc4]" },
  { label: "Цэвэр ашиг", value: "232,500 ₮", icon: ChartNoAxesCombined, tile: "bg-[#def3e9] text-[#15895a]", tone: "text-[#15895a]", total: true },
];

const tabs = [
  { label: "Нүүр", icon: House },
  { label: "Бараа", icon: Package },
  null, // the cart button sits here
  { label: "Тайлан", icon: ChartColumn, active: true },
  { label: "Профайл", icon: User },
];

const round = "grid size-8 shrink-0 place-items-center rounded-full border border-[#e3e8e6] bg-white";

export function AppPhone() {
  return (
    <div
      role="img"
      aria-label="Цахим дэвтэр аппын санхүүгийн тайлангийн дэлгэц, жишээ тоо баримттай"
      // Drawn at one size; narrow screens shrink the whole phone so nothing reflows.
      className="relative mx-auto w-[308px] select-none [zoom:0.74] min-[360px]:[zoom:0.87] min-[390px]:[zoom:0.96] min-[400px]:[zoom:1]"
    >
      {/* Side buttons */}
      <span aria-hidden className="absolute -left-[3px] top-28 h-8 w-[3px] rounded-l-sm bg-[#2a2d2c]" />
      <span aria-hidden className="absolute -left-[3px] top-40 h-14 w-[3px] rounded-l-sm bg-[#2a2d2c]" />
      <span aria-hidden className="absolute -right-[3px] top-44 h-20 w-[3px] rounded-r-sm bg-[#2a2d2c]" />

      <Reveal className="rounded-[52px] bg-[#101211] p-[9px] shadow-[var(--shadow-lift)] ring-2 ring-[#3a3f3d]">
        <div aria-hidden className="relative overflow-hidden rounded-[44px] bg-[linear-gradient(160deg,#e4f3ec,#f6f8f9_30%,#f4f5fa)] text-[#141716]">
          {/* Status bar and island */}
          <div className="flex items-center justify-between px-6 pb-1 pt-3 text-[13px] font-semibold">
            <span className="tnum">00:45</span>
            <span className="absolute left-1/2 top-2.5 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-black" />
            <span className="flex items-center gap-1">
              <span className="flex items-end gap-[2px]">
                {[4, 6, 8, 10].map((h) => (
                  <span key={h} className="w-[3px] rounded-[1px] bg-current" style={{ height: h }} />
                ))}
              </span>
              <span className="relative ml-1 h-[11px] w-[22px] rounded-[3px] border border-current p-[1.5px]">
                <span className="block h-full w-3/4 rounded-[1px] bg-current" />
              </span>
            </span>
          </div>

          {/* Title bar */}
          <div className="m-fill flex items-center gap-2 px-3 pt-3">
            <span className={round}>
              <ChevronLeft size={17} />
            </span>
            <span className="min-w-0 flex-1 truncate text-[15px] font-bold">Санхүүгийн тайлан</span>
            <span className={round}>
              <Download size={15} />
            </span>
            <span className={round}>
              <Share2 size={15} />
            </span>
          </div>

          {/* Period */}
          <div className="m-fill grid grid-cols-2 gap-2 px-3 pt-3 [--i:1]">
            <span className="flex items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-[#1c9a67] bg-[#e8f6ef] py-1.5 text-[#137a50]">
              <CalendarDays size={13} />
              <span className="text-center leading-tight">
                <span className="block text-[11px] font-bold">Сүүлийн 1 сар</span>
                <span className="tnum block text-[8px] font-semibold">2026.12.01 – 2026.12.31</span>
              </span>
            </span>
            <span className="flex items-center justify-center gap-1.5 rounded-[14px] border border-[#e3e8e6] bg-white text-[10px] font-semibold text-[#5b6462]">
              <CalendarSearch size={13} />
              Хугацаагаар хайх
            </span>
          </div>
          <p className="m-fill px-3 pt-1.5 text-[10px] text-[#5b6462] [--i:1]">сонгосон хугацаан дах мэдээлэл</p>
          <p className="m-fill px-4 pb-1.5 pt-2 text-[11px] font-bold text-[#5b6462] [--i:2]">Ерөнхий</p>

          {/* Figures */}
          <ul className="mx-3 rounded-[20px] bg-white px-3 py-1 shadow-[0_6px_18px_rgb(20_40_32/0.07)]">
            {rows.map((r, i) => (
              <li
                key={r.label}
                className={cx("m-fill flex items-center gap-2.5 py-[7px]", i > 0 && "border-t border-[#eef1f0]")}
                style={{ ["--i" as string]: i + 2 }}
              >
                <span className={cx("grid size-8 shrink-0 place-items-center rounded-[10px]", r.tile)}>
                  <r.icon size={15} />
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className={cx("block truncate text-[11.5px]", r.total ? "font-extrabold" : "font-semibold")}>{r.label}</span>
                  {r.note ? <span className="block text-[9px] text-[#7a8280]">{r.note}</span> : null}
                </span>
                <span className={cx("tnum shrink-0 font-bold", r.total ? "text-[14px]" : "text-[12px]", r.tone)}>{r.value}</span>
              </li>
            ))}
          </ul>

          {/* Tab bar with the raised cart button */}
          <div className="mt-7 px-2 pb-1.5">
            <div className="grid grid-cols-5 items-end rounded-[24px] bg-white px-1 pb-1.5 pt-2 shadow-[0_-2px_18px_rgb(20_40_32/0.09)]">
              {tabs.map((t) =>
                t === null ? (
                  <span key="cart" className="m-pop -mt-8 mb-1 grid size-12 place-items-center justify-self-center rounded-full border-4 border-white bg-[#17905d] text-white shadow-[0_6px_14px_rgb(23_144_93/0.4)] [--d:600ms] box-content">
                    <ShoppingCart size={19} fill="currentColor" />
                  </span>
                ) : (
                  <span key={t.label} className={cx("flex flex-col items-center gap-0.5 text-[9px] font-semibold", t.active ? "text-[#15895a]" : "text-[#5b6462]")}>
                    <span className={cx("grid h-6 w-10 place-items-center rounded-full", t.active && "bg-[#def3e9]")}>
                      <t.icon size={16} />
                    </span>
                    {t.label}
                  </span>
                ),
              )}
            </div>
            {/* Home indicator */}
            <span className="mx-auto mt-2 block h-1 w-24 rounded-full bg-[#141716]" />
          </div>
        </div>
      </Reveal>
    </div>
  );
}
