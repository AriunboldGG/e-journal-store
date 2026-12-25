import { bankTransferNote, site } from "@/lib/site";
import type { PaymentMethod } from "@/lib/data/types";

/**
 * The one place that knows about payment methods.
 * QPay is a frontend demo for now (see lib/qpay.ts): no money moves and no
 * QPay server is called. Connect the real QPay API before taking payments.
 */
export type PaymentOption = {
  value: PaymentMethod;
  label: string;
  description: string;
};

export const paymentOptions: PaymentOption[] = [
  {
    value: "qpay",
    label: "QPay",
    description: "Банкны аппаараа QR код уншуулж эсвэл аппаа сонгоод шууд төлнө.",
  },
  {
    value: "bank_transfer",
    label: "Дансаар шилжүүлэх",
    description: bankTransferNote,
  },
  {
    value: "cash_on_delivery",
    label: "Хүргэлтээр бэлнээр төлөх",
    // TODO(owner): confirm cash-on-delivery terms.
    description: "Бараагаа хүлээн авахдаа төлнө.",
  },
];

/** What the customer should do after placing an order. */
export function nextStep(method: PaymentMethod, paid = false): string {
  if (method === "qpay") {
    return paid
      ? "Төлбөр хүлээн авлаа. Манай ажилтан хүргэлтийн цагийг тохирохоор тантай холбогдоно."
      : "QPay-ээр төлбөрөө төлснөөр захиалга баталгаажна.";
  }
  if (method === "bank_transfer") {
    return `${bankTransferNote} Асуух зүйл байвал ${site.phoneDisplay} дугаарт залгана уу.`;
  }
  return "Манай ажилтан хүргэлтийн цагийг тохирохоор тантай холбогдоно. Төлбөрөө бараагаа хүлээн авахдаа төлнө.";
}
