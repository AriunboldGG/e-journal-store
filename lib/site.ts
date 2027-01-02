import store from "./data/store.json";

/**
 * Company facts. Source: the owner's brief, quoting https://www.tsahimdevter.mn/.
 * Do not add customers, reviews, ratings or statistics here.
 */
export const site = {
  /** The shop's name in the app (`npm run sync`). */
  name: store.name,
  company: "Цахим дэвтэр софт ХХК",
  tagline: "Таны бизнесийн хувийн санхүүч",
  description:
    "Цахим дэвтэр бол жижиг, дунд бизнес эрхлэгчдэд зориулсан борлуулалт, бараа материал, авлага ба өглөг, хүргэлт, өдрийн хаалт, олон салбар, тайлан зэрэг үйлчилгээг нэг дороос удирдах боломжийг олгодог аппликейшн юм.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "info@tsahimdevter.mn",
  phone: "+97691031616",
  phoneDisplay: "+976 9103 1616",
  address: "Улаанбаатар хот, Сүхбаатар дүүрэг",
  // TODO(owner): confirm support hours. The current site says both 24/7 and Mon–Fri 09:00–18:00.
  hours: "Даваа–Баасан, 09:00–18:00",
  facebook: "https://www.facebook.com/profile.php?id=61596598800453",
  privacy: "https://www.tsahimdevter.mn/privacy",
  appStore: "https://apps.apple.com/us/app/%D1%86%D0%B0%D1%85%D0%B8%D0%BC-%D0%B4%D1%8D%D0%B2%D1%82%D1%8D%D1%80/id6809811968",
  googlePlay: "https://play.google.com/store/apps/details?id=com.tsahimdevter",
  appFeatures: [
    "Борлуулалт",
    "Бараа материал",
    "Авлага ба өглөг",
    "Хүргэлт",
    "Өдрийн хаалт",
    "Олон салбар",
    "Тайлан",
  ],
} as const;

export const mainNav = [
  { href: "/", label: "Нүүр" },
  { href: "/products", label: "Бүтээгдэхүүн" },
  { href: "/contact", label: "Холбоо барих" },
] as const;

// TODO(owner): the bank account for transfers is not known yet.
export const bankTransferNote =
  "Манай ажилтан тантай холбогдож төлбөрийн мэдээллийг өгнө.";
