/**
 * Company facts. Source: the owner's brief, quoting https://www.tsahimdevter.mn/.
 * Do not add customers, reviews, ratings or statistics here.
 */
export const site = {
  name: "Цахим дэвтэр",
  company: "Цахим дэвтэр софт ХХК",
  tagline: "Таны бизнесийн хувийн санхүүч",
  description:
    "Дэлгүүрийн тоног төхөөрөмжийг онлайнаар захиалж, хүргүүлж аваарай. Цахим дэвтэр апп-ын албан ёсны дэлгүүр.",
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
  mission:
    "Монголын жижиг, дунд бизнес эрхлэгчид өдөр тутмын худалдаагаа хялбар, ил тод, цахим хэлбэрээр удирдах боломжийг олгох.",
  vision: "Цахим хэлбэрээр бизнесээ амар удирдах",
  origin:
    "Бизнес эрхлэгч худалдаачидтай ярилцаж, тэдний өдөр тутам тулгардаг бэрхшээлийг харсны үр дүнд Цахим дэвтэр бий болсон.",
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
  { href: "/about", label: "Бидний тухай" },
  { href: "/contact", label: "Холбоо барих" },
] as const;

// TODO(owner): the bank account for transfers is not known yet.
export const bankTransferNote =
  "Манай ажилтан тантай холбогдож төлбөрийн мэдээллийг өгнө.";
