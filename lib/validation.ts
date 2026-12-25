import { z } from "zod";

/** Districts we deliver to. TODO(owner): confirm the delivery area. */
export const districts = [
  "Баянгол",
  "Баянзүрх",
  "Сонгинохайрхан",
  "Сүхбаатар",
  "Хан-Уул",
  "Чингэлтэй",
  "Налайх",
  "Багануур",
  "Багахангай",
] as const;

/** Strips spaces, dashes and a leading +976, leaving 8 digits. */
export function normalizePhone(raw: string): string {
  let d = raw.replace(/[\s\-().]/g, "");
  if (d.startsWith("+976")) d = d.slice(4);
  else if (d.startsWith("976") && d.length === 11) d = d.slice(3);
  return d;
}

const phone = z
  .string({ error: "Утасны дугаараа оруулна уу." })
  .transform(normalizePhone)
  .pipe(z.string().regex(/^\d{8}$/, { error: "Утасны дугаар 8 оронтой байна." }));

const fullName = z
  .string({ error: "Нэрээ оруулна уу." })
  .trim()
  .min(1, { error: "Нэрээ оруулна уу." })
  .min(2, { error: "Нэрээ бүтэн оруулна уу." })
  .max(80, { error: "Нэр хэт урт байна." });

const email = z
  .string({ error: "И-мэйл хаягаа оруулна уу." })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "И-мэйл хаяг буруу байна." }));

const password = z
  .string({ error: "Нууц үгээ оруулна уу." })
  .min(8, { error: "Нууц үг дор хаяж 8 тэмдэгт байна." })
  .max(72, { error: "Нууц үг хэт урт байна." });

export const signUpSchema = z.object({
  fullName,
  email,
  phone,
  password,
});

export const signInSchema = z.object({
  email,
  password: z.string({ error: "Нууц үгээ оруулна уу." }).min(1, { error: "Нууц үгээ оруулна уу." }),
});

export const forgotSchema = z.object({ email });

export const resetSchema = z
  .object({
    password,
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    error: "Нууц үг таарахгүй байна.",
    path: ["confirm"],
  });

export const profileSchema = z.object({ fullName, phone });

export const paymentMethods = ["qpay", "bank_transfer", "cash_on_delivery"] as const;

export const checkoutSchema = z.object({
  fullName,
  phone,
  district: z.enum(districts, { error: "Дүүргээ сонгоно уу." }),
  address: z
    .string({ error: "Хаягаа оруулна уу." })
    .trim()
    .min(5, { error: "Хаягаа дэлгэрэнгүй бичнэ үү." })
    .max(300, { error: "Хаяг хэт урт байна." }),
  note: z.string().trim().max(500, { error: "Тэмдэглэл 500 тэмдэгтээс ихгүй байна." }).optional().default(""),
  paymentMethod: z.enum(paymentMethods, { error: "Төлбөрийн хэлбэрээ сонгоно уу." }),
  idempotencyKey: z.uuid(),
  items: z
    .array(
      z.object({
        productId: z.uuid(),
        size: z.string().trim().min(1).max(20).nullable().optional(),
        quantity: z.number().int().min(1).max(99),
      }),
    )
    .min(1, { error: "Сагс хоосон байна." })
    .max(50),
});

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutData = z.output<typeof checkoutSchema>;

export const contactSchema = z.object({
  name: fullName,
  phone: z
    .string()
    .transform(normalizePhone)
    .pipe(z.string().regex(/^(\d{8})?$/, { error: "Утасны дугаар 8 оронтой байна." })),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.union([z.literal(""), z.email({ error: "И-мэйл хаяг буруу байна." })])),
  message: z
    .string({ error: "Зурвасаа бичнэ үү." })
    .trim()
    .min(10, { error: "Зурвас дор хаяж 10 тэмдэгт байна." })
    .max(2000, { error: "Зурвас 2000 тэмдэгтээс ихгүй байна." }),
}).refine((v) => v.phone !== "" || v.email !== "", {
  error: "Утас эсвэл и-мэйлийн аль нэгийг оруулна уу.",
  path: ["phone"],
});

/** Field errors keyed by field name, first message only. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};
