// Writes supabase/demo-data.json. DEMO DATA: replace products, prices and photos before launch.
import { createHash } from "node:crypto";
import { existsSync, writeFileSync } from "node:fs";

const W = ["XS", "S", "M", "L", "XL"];
const M = ["S", "M", "L", "XL", "XXL"];
const K = ["2–3 нас", "4–5 нас", "6–7 нас", "8–9 нас"];
const SW = ["36", "37", "38", "39", "40", "41"];
const SM = ["39", "40", "41", "42", "43", "44", "45"];

const categories = [
  ["Эмэгтэй хувцас", "women"],
  ["Эрэгтэй хувцас", "men"],
  ["Хүүхдийн хувцас", "kids"],
  ["Гутал", "shoes"],
  ["Цүнх ба дагалдах", "bags"],
].map(([name, slug], i) => ({ id: `6f1c2a10-0000-4000-8000-00000000000${i + 1}`, name, slug, sort_order: i + 1 }));

const spec = (material, color, care, extra = []) => [
  { label: "Материал", value: material },
  { label: "Өнгө", value: color },
  ...extra,
  { label: "Арчилгаа", value: care },
];
const wash30 = "30°C-д угаана, хатаагчид хийхгүй";
const dry = "Хими цэвэрлэгээ";
const wipe = "Чийгтэй даавуугаар арчина";

// [slug, name, category, season, price, compareAt, stock, featured, sizes, short, description, specs, images[[file, alt]]]
const rows = [
  ["urt-puujin-kurtik-shar", "Урт өвлийн пуужин куртик, шар", "women", "winter", 389000, 459000, 12, true, W,
    "Өвдөг хүртэл урт, малгайтай дулаан куртик. −30°C хүйтэнд тохиромжтой.",
    "Дотроо нийлэг хөвөн дүүргэгчтэй тул хөнгөн атлаа дулаан. Бүсэлхийн бүс, салхинаас хамгаалах өндөр захтай. Ус нэвтрүүлэхгүй гадартай тул цас, нойтон цасанд норохгүй.",
    spec("Полиэстр гадар, нийлэг хөвөн дүүргэгч", "Шар", dry, [{ label: "Урт", value: "Өвдөг хүртэл" }]),
    [["w-puffer-long", "Шар урт пуужин куртик өмссөн эмэгтэй"]]],
  ["bogino-puujin-kurtik-yagaan", "Богино пуужин куртик, ягаан", "women", "winter", 289000, null, 4, true, W,
    "Ташаа хүртэл урттай, хөнгөн, дулаан куртик. Өдөр тутамд өмсөхөд тохиромжтой.",
    "Зөөлөн ягаан өнгөтэй, том халаастай. Ханцуйн үзүүр нь уян тул салхи орохгүй. Жинсэн өмд, ноосон цамцтай хослуулахад тохиромжтой.",
    spec("Полиэстр гадар, нийлэг хөвөн дүүргэгч", "Ягаан", dry),
    [["w-puffer-pink", "Дэгээнд өлгөөтэй ягаан ба ногоон пуужин куртик"]]],
  ["urt-daashinz-ulbar-shar", "Урт даашинз, улбар шар", "women", "summer", 159000, null, 9, false, W,
    "Шагай хүртэл урт, зөөлөн даавуун даашинз. Зуны баяр, зугаалгад тохиромжтой.",
    "Биед наалдахгүй, сэрүүн даавуу. Урт ханцуйтай тул наранд хамгаална. Энгийн пүүз эсвэл шаахайтай хослуулна.",
    spec("Вискоз 95%, эластан 5%", "Улбар шар", wash30),
    [["w-dress-orange", "Улбар шар урт даашинз өмссөн эмэгтэй"]]],
  ["undur-belkhuustei-jinsen-umd", "Өндөр бэлхүүстэй жинсэн өмд", "women", "spring-autumn", 119000, null, 20, true, W,
    "Өндөр бэлхүүстэй, шулуун загварын жинсэн өмд. Бүх цамцтай зохицно.",
    "Бага зэрэг сунадаг даавуутай тул хөдөлгөөнд саад болохгүй. Таван халаастай, металл товчтой. Олон угаалгад өнгө алдахгүй.",
    spec("Хөвөн 98%, эластан 2%", "Цэнхэр", wash30),
    [["w-jeans-1", "Цэнхэр жинсэн өмд, хажуугаас"], ["w-jeans-2", "Цэнхэр жинсэн өмд өмссөн эмэгтэй"]]],
  ["emegtei-suuri-futbolk-tsutsgii", "Хөвөн суурь футболк, цөцгий өнгө", "women", "summer", 39000, null, 30, false, W,
    "Зөөлөн хөвөн даавуун, чөлөөтэй загварын футболк.",
    "Өдөр бүр өмсөхөд тохиромжтой энгийн футболк. Хүзүүвч нь сунаж хэлбэрээ алдахгүй. Пиджак, куртикны дотор өмсөж болно.",
    spec("Хөвөн 100%", "Цөцгий", wash30),
    [["w-tee-cream", "Цөцгий өнгийн футболк, урдаас"]]],
  ["uvliin-kurtik-khar-khukh", "Өвлийн дулаан куртик, хар хөх", "men", "winter", 349000, null, 0, false, M,
    "Цасан хээтэй, дулаан дүүргэгчтэй эрэгтэй куртик.",
    "Салхи, цаснаас хамгаалах гадартай. Дотор талдаа утасны халаастай. Ханцуйн үзүүр, доод хэсэг нь уян.",
    spec("Полиэстр гадар, нийлэг хөвөн дүүргэгч", "Хар хөх", dry),
    [["m-jacket-navy", "Хар хөх куртикны даавуу, ойроос"]]],
  ["eregtei-suuri-futbolk-khar", "Хөвөн суурь футболк, хар", "men", "summer", 45000, null, 40, true, M,
    "Өтгөн хөвөн даавуун, энгийн хар футболк.",
    "Олон угаалгад хэлбэр, өнгөө хадгална. Ганцаараа эсвэл цамц, куртикны дотор өмсөхөд тохиромжтой.",
    spec("Хөвөн 100%, 180 г/м²", "Хар", wash30),
    [["m-tee-black-1", "Өлгүүрт өлгөөтэй хар футболк"], ["m-tee-black-2", "Хар футболкны хүзүүвч, ойроос"]]],
  ["eregtei-suuri-futbolk-tsagaan", "Хөвөн суурь футболк, цагаан", "men", "summer", 45000, null, 35, false, M,
    "Өтгөн хөвөн даавуун, энгийн цагаан футболк.",
    "Нэвт харагдахгүй өтгөн даавуутай. Хүзүүвч нь сунаж хэлбэрээ алдахгүй.",
    spec("Хөвөн 100%, 180 г/м²", "Цагаан", wash30),
    [["m-tee-white-1", "Цагаан футболк, урдаас"], ["m-tee-white-2", "Цагаан футболк, саарал дэвсгэр дээр"]]],
  ["urgun-futbolk-shargal", "Өргөн загварын футболк, шаргал", "men", "summer", 55000, null, 18, false, M,
    "Мөрөө унжуулсан, чөлөөтэй загварын футболк.",
    "Зузаан хөвөн даавуутай, өргөн загвартай. Жинсэн болон спорт өмдтэй хослуулна.",
    spec("Хөвөн 100%, 220 г/м²", "Шаргал", wash30),
    [["m-tee-camel", "Өлгүүрт өлгөөтэй шаргал футболк"]]],
  ["oversize-futbolk-yagaan", "Oversize футболк, тоос ягаан", "men", "summer", 49000, null, 22, false, M,
    "Тоос ягаан өнгийн, өргөн загварын футболк.",
    "Зөөлөн, агааржуулалт сайтай даавуу. Эрэгтэй, эмэгтэй хэн ч өмсөж болно.",
    spec("Хөвөн 100%", "Тоос ягаан", wash30),
    [["m-tee-pink", "Өлгүүрт өлгөөтэй тоос ягаан футболк"]]],
  ["shuluun-jinsen-umd-eregtei", "Шулуун загварын жинсэн өмд", "men", "spring-autumn", 129000, null, 16, false, ["30", "31", "32", "33", "34", "36"],
    "Шулуун загвартай, бат бөх эрэгтэй жинсэн өмд.",
    "Өтгөн жинсэн даавуутай тул удаан эдэлгээтэй. Бэлхүүсийн хэмжээг инчээр заасан.",
    spec("Хөвөн 100%", "Хар хөх", wash30, [{ label: "Хэмжээ", value: "Бэлхүүс, инчээр" }]),
    [["m-jeans", "Хар хөх жинсэн өмд, ойроос"]]],
  ["khuukhdiin-uvliin-kurtik", "Хүүхдийн өвлийн куртик, малгайтай", "kids", "winter", 149000, null, 10, true, K,
    "Хүүхдэд зориулсан хөнгөн, дулаан куртик.",
    "Цахилгаан товчны дотор талдаа эрүү хамгаалагчтай. Гэрэл ойлгогч туузтай тул харанхуйд харагдана.",
    spec("Полиэстр гадар, нийлэг хөвөн дүүргэгч", "Саарал", wash30),
    [["k-winter-jacket", "Саарал куртик, сүлжмэл малгай өмссөн хүүхэд"]]],
  ["khuukhdiin-futbolk-short-ij-burdel", "Хүүхдийн футболк, шорт иж бүрдэл", "kids", "summer", 59000, null, 14, false, K,
    "Хээтэй футболк, хаки шорт бүхий зуны иж бүрдэл.",
    "Зөөлөн хөвөн даавуу тул хүүхдийн арьсыг цочроохгүй. Шорт нь уян бүстэй.",
    spec("Хөвөн 100%", "Саарал, хаки", wash30),
    [["k-set-summer", "Хээтэй футболк ба хаки шорт, дээрээс"]]],
  ["khuukhdiin-kombinezon-khaki", "Хүүхдийн комбинезон, хаки", "kids", "summer", 69000, null, 8, false, K,
    "Мөрний оосортой, богино комбинезон.",
    "Оосор нь тохируулгатай тул хүүхэд томрох тусам уртасгаж болно. Урд талдаа том халаастай.",
    spec("Хөвөн 100%", "Хаки", wash30),
    [["k-overalls", "Хаки комбинезон өмссөн хүүхэд"]]],
  ["khuukhdiin-flis-kurtik", "Хүүхдийн зөөлөн флис куртик", "kids", "spring-autumn", 79000, null, 11, false, K,
    "Хавар, намарт өмсөх зөөлөн, дулаан флис куртик.",
    "Хөнгөн, хурдан хатдаг флис даавуутай. Товчтой тул өмсөхөд амар.",
    spec("Полиэстр флис 100%", "Цагаан", wash30),
    [["k-fleece", "Өлгүүрт өлгөөтэй цагаан флис куртик"]]],
  ["khuukhdiin-sudaltai-tsamts", "Хүүхдийн судалтай урт ханцуйтай цамц", "kids", "spring-autumn", 42000, null, 25, false, K,
    "Судалтай, урт ханцуйтай хөвөн цамц.",
    "Зөөлөн хөвөн даавуутай. Комбинезон, жинсэн өмдтэй хослуулна.",
    spec("Хөвөн 100%", "Цагаан, хар хөх судал", wash30),
    [["k-beanie", "Судалтай цамц, улаан малгай өмссөн хүүхэд"]]],
  ["undur-turiitei-gutal-khuren", "Эмэгтэй өндөр түрийтэй гутал, хүрэн", "shoes", "spring-autumn", 259000, 299000, 6, true, SW,
    "Шовх хамартай, өндөр түрийтэй арьсан гутал.",
    "Жинхэнэ арьсан гадартай, тав тухтай намхан өсгийтэй. Даашинз, жинсэн өмдтэй хослуулна.",
    spec("Жинхэнэ арьс", "Хүрэн", wipe),
    [["s-boots-tall", "Хүрэн өндөр түрийтэй гутал"]]],
  ["lakan-botink-khar", "Лакан ботинк, хар", "shoes", "spring-autumn", 189000, null, 9, false, SW,
    "Гялгар лакан арьсан, зузаан ултай ботинк.",
    "Уяатай тул хөлөнд яг тохирно. Зузаан ул нь гулсахаас хамгаална.",
    spec("Лакан арьс, резин ул", "Хар", wipe),
    [["s-boots-patent", "Хар лакан ботинк, модон шалан дээр"]]],
  ["ilgen-botink-khuren-ulaan", "Илгэн ботинк, хүрэн улаан", "shoes", "spring-autumn", 219000, null, 7, false, SM,
    "Илгэн арьсан, бат бөх ултай эрэгтэй ботинк.",
    "Хотод болон гадаа өмсөхөд тохиромжтой. Ул нь хөнгөн, гулсдаггүй.",
    spec("Илгэн арьс, резин ул", "Хүрэн улаан", "Илгэн арьсны сойзоор цэвэрлэнэ"),
    [["s-boots-suede", "Хүрэн улаан илгэн ботинк"]]],
  ["uvliin-arisan-botink-khar", "Өвлийн арьсан ботинк, хар", "shoes", "winter", 239000, null, 13, true, SM,
    "Дотроо ноосон доторлогоотой, дулаан ботинк.",
    "Хүйтэнд хатуурдаггүй резин ултай. Ус нэвтрүүлэхгүй арьсан гадартай.",
    spec("Жинхэнэ арьс, ноосон доторлогоо", "Хар", wipe),
    [["s-boots-black", "Хар арьсан өвлийн ботинк"]]],
  ["daavuun-puuz-khar", "Даавуун пүүз, хар", "shoes", "summer", 79000, null, 3, false, ["36", "37", "38", "39", "40", "41", "42", "43", "44"],
    "Хөнгөн, энгийн загварын даавуун пүүз.",
    "Зуны улиралд өдөр бүр өмсөхөд тохиромжтой. Резин ултай, цагаан уяатай.",
    spec("Даавуу, резин ул", "Хар", "Гараар угаана"),
    [["s-canvas", "Хар даавуун пүүз өмссөн хөл"]]],
  ["mur-nii-tsunkh-shar", "Жижиг мөрний цүнх, шар", "bags", "all", 89000, null, 12, true, [],
    "Гинжин оосортой, авсаархан мөрний цүнх.",
    "Утас, түрийвч, түлхүүр багтана. Оосрыг нь мөрөн дээгүүр эсвэл хөндлөн зүүж болно.",
    spec("Хиймэл арьс", "Шар", wipe, [{ label: "Хэмжээ", value: "22 × 14 × 7 см" }]),
    [["b-yellow", "Шар мөрний цүнх барьсан гар"]]],
  ["arisan-gar-tsunkh-bor", "Арьсан гар цүнх, бор", "bags", "all", 179000, null, 5, false, [],
    "Хатуу хэлбэртэй, жинхэнэ арьсан гар цүнх.",
    "Дотроо хоёр тасалгаатай, цахилгаан халаастай. Салдаг мөрний оосортой.",
    spec("Жинхэнэ арьс", "Бор", wipe, [{ label: "Хэмжээ", value: "28 × 22 × 11 см" }]),
    [["b-brown", "Тавиур дээрх бор арьсан цүнхнүүд"]]],
  ["gar-tsunkh-tsaivar-bor", "Гар цүнх, цайвар бор", "bags", "all", 129000, null, 9, false, [],
    "Зөөлөн өнгөтэй, гоёлын гар цүнх.",
    "Соронзон товчтой, дотроо жижиг халаастай. Ажил, баяр ёслолд тохиромжтой.",
    spec("Хиймэл арьс", "Цайвар бор", wipe, [{ label: "Хэмжээ", value: "25 × 15 × 9 см" }]),
    [["b-beige", "Цайвар бор гар цүнх барьсан гар"]]],
  ["daavuun-uurgevch", "Даавуун үүргэвч", "bags", "all", 99000, null, 14, false, [],
    "Арьсан оосортой, бат бөх даавуун үүргэвч.",
    "Нөтбүүк, ном, хувцас багтана. Ус үл нэвтрэх даавуутай.",
    spec("Даавуу, жинхэнэ арьсан оосор", "Саарал цэнхэр", "Гараар угаана", [{ label: "Багтаамж", value: "20 л" }]),
    [["b-backpack", "Саарал цэнхэр даавуун үүргэвч"]]],
  ["suljmel-oroolt-ulbar-shar", "Бүдүүн сүлжмэл ороолт, улбар шар", "bags", "winter", 59000, null, 15, false, [],
    "Зузаан, дулаан сүлжмэл ороолт.",
    "Хүзүүгээ ороож эсвэл мөрөн дээрээ нөмрөх боломжтой. Өвлийн куртиктэй сайхан зохицно.",
    spec("Нийлэг ноос", "Улбар шар", "Гараар хүйтэн усаар угаана", [{ label: "Хэмжээ", value: "180 × 40 см" }]),
    [["w-scarf-knit", "Улбар шар сүлжмэл ороолт"]]],
];

// Stock split across the sizes, the remainder going to the middle ones.
const variantsOf = (color, sizes, stock) => {
  if (sizes.length === 0) return [{ color, size: null, stock }];
  const base = Math.floor(stock / sizes.length);
  const byMiddle = sizes.map((_, i) => i).sort((a, b) => Math.abs(a - (sizes.length - 1) / 2) - Math.abs(b - (sizes.length - 1) / 2));
  const extra = new Set(byMiddle.slice(0, stock % sizes.length));
  return sizes.map((size, i) => ({ color, size, stock: base + (extra.has(i) ? 1 : 0) }));
};

// Close-ups cut from the product's own photos by scripts/make-detail-photos.py.
const withCloseUps = (name, images) => {
  const closeUps = images.flatMap(([file]) =>
    [1, 2]
      .filter((n) => existsSync(new URL(`../public/products/${file}-d${n}.jpg`, import.meta.url)))
      .map((n) => [`${file}-d${n}`, `${name}: ойрын зураг`]),
  );
  return [...images, ...closeUps];
};

// The 12-digit number in a product's address (/product/813983480633). Derived from
// the row's key, so it stays the same every time the data is rebuilt.
const publicId = (key) => String(100_000_000_000 + (parseInt(createHash("sha256").update(key).digest("hex").slice(0, 12), 16) % 900_000_000_000));

const start = Date.parse("2026-12-20T10:00:00+08:00");
const products = rows.map((r, i) => {
  const [slug, name, category, season, price, compare_at_price, stock, is_featured, sizes, short_description, description, specs, images] = r;
  return {
    id: `8a3d5b20-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
    name, slug: publicId(slug), category, season, sizes,
    code: `${category.toUpperCase()}-${String(i + 1).padStart(3, "0")}`,
    variants: variantsOf(specs.find((s) => s.label === "Өнгө").value, sizes, stock), short_description, description, price, compare_at_price, stock, is_featured,
    created_at: new Date(start - i * 86400000).toISOString().replace("Z", "+00:00"),
    specs,
    images: withCloseUps(name, images).map(([file, alt]) => ({ url: `/products/${file}.jpg`, alt })),
  };
});

writeFileSync(
  new URL("../supabase/demo-data.json", import.meta.url),
  JSON.stringify({
    _notice: "DEMO DATA. Жишээ өгөгдөл. Replace every product, price and photo before launch. Photos: Pexels (free license), see public/products/CREDITS.md.",
    categories, products,
  }, null, 2) + "\n",
);
console.log(products.length, "products");
