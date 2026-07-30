import path from "node:path";
import { PassThrough } from "node:stream";

import { PersianShaper } from "arabic-persian-reshaper";
import PDFDocument from "pdfkit";

export type PayslipPdfItem = {
  kind: "EARNING" | "DEDUCTION" | "ADVANCE_RECOVERY" | "ADJUSTMENT" | string;
  label: string;
  amount: string | number;
};

export type PayslipPdfInput = {
  companyName?: string;
  employeeNumber: string;
  employeeName: string | null;
  bankAccountMasked?: string | null;
  runNumber: string;
  periodLabel: string;
  periodYear: number;
  periodMonth: number;
  currency: string;
  paidAt: Date | null;
  baseSalary: string | number;
  earningsTotal: string | number;
  deductionsTotal: string | number;
  advanceRecoveryTotal: string | number;
  grossAmount: string | number;
  netAmount: string | number;
  notes?: string | null;
  items: PayslipPdfItem[];
};

const KIND_LABEL_FA: Record<string, string> = {
  EARNING: "مزایا",
  DEDUCTION: "کسورات",
  ADVANCE_RECOVERY: "مساعده",
  ADJUSTMENT: "تعدیل",
};

const FONT_PATH = path.join(
  process.cwd(),
  "assets/fonts/Vazirmatn-Regular.ttf",
);

function amountText(value: string | number, currency: string): string {
  const n = typeof value === "number" ? value : Number(value);
  const formatted = Number.isFinite(n)
    ? new Intl.NumberFormat("en-US").format(n)
    : String(value);
  return `${formatted} ${currency}`;
}

/** Shape + reverse Persian/Arabic for visual RTL in PDFKit (no GSUB shaping). */
function rtl(text: string): string {
  if (!text) return "";
  const shaped = PersianShaper.convertArabic(text);
  return Array.from(shaped).reverse().join("");
}

function writeRight(
  doc: PDFKit.PDFDocument,
  text: string,
  xRight: number,
  y: number,
  options: { fontSize?: number; width?: number } = {},
) {
  const fontSize = options.fontSize ?? 10;
  const width = options.width ?? 260;
  doc.fontSize(fontSize);
  doc.text(rtl(text), xRight - width, y, {
    width,
    align: "right",
    lineBreak: false,
  });
}

function collectPdfBuffer(doc: PDFKit.PDFDocument): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const stream = new PassThrough();
    const chunks: Buffer[] = [];
    stream.on("data", (chunk: Buffer) => chunks.push(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolve(Buffer.concat(chunks)));
    doc.pipe(stream);
  });
}

/**
 * Build a payslip PDF buffer from immutable PayrollLine snapshot fields.
 * Layout is pragmatic RTL (right-aligned Persian labels + Latin amounts).
 */
export async function generatePayslipPdf(
  input: PayslipPdfInput,
): Promise<Buffer> {
  const doc = new PDFDocument({
    size: "A4",
    margin: 48,
    info: {
      Title: `Payslip ${input.runNumber}`,
      Author: input.companyName ?? "Kadoos Engineering Group",
    },
  });

  const bufferPromise = collectPdfBuffer(doc);

  doc.registerFont("Vazirmatn", FONT_PATH);
  doc.font("Vazirmatn");

  const pageWidth = doc.page.width;
  const right = pageWidth - 48;
  const left = 48;
  let y = 48;

  const company = input.companyName ?? "گروه مهندسین کادوس";
  writeRight(doc, company, right, y, { fontSize: 16, width: 320 });
  y += 28;
  writeRight(doc, "فیش حقوقی کارکنان", right, y, { fontSize: 13, width: 320 });
  y += 22;
  writeRight(
    doc,
    `دوره ${input.periodLabel} (${input.periodYear}/${String(input.periodMonth).padStart(2, "0")})`,
    right,
    y,
    { fontSize: 10, width: 320 },
  );
  y += 18;
  writeRight(doc, `شماره اجرا: ${input.runNumber}`, right, y, {
    fontSize: 10,
    width: 320,
  });
  y += 16;
  if (input.paidAt) {
    writeRight(
      doc,
      `تاریخ پرداخت: ${input.paidAt.toISOString().slice(0, 10)}`,
      right,
      y,
      { fontSize: 9, width: 320 },
    );
    y += 14;
  }

  y += 10;
  doc
    .moveTo(left, y)
    .lineTo(right, y)
    .strokeColor("#5FAFC4")
    .lineWidth(0.8)
    .stroke();
  y += 16;

  writeRight(doc, `نام: ${input.employeeName?.trim() || "—"}`, right, y, {
    width: 320,
  });
  y += 16;
  writeRight(doc, `شماره پرسنلی: ${input.employeeNumber}`, right, y, {
    width: 320,
  });
  y += 16;
  if (input.bankAccountMasked) {
    writeRight(doc, `حساب (ماسک‌شده): ${input.bankAccountMasked}`, right, y, {
      width: 320,
    });
    y += 16;
  }

  y += 12;
  writeRight(doc, "ریز اقلام", right, y, { fontSize: 12, width: 200 });
  y += 18;

  doc.fontSize(9);
  doc.text(rtl("مبلغ"), left, y, { width: 120, align: "left" });
  doc.text(rtl("نوع"), left + 130, y, { width: 90, align: "right" });
  doc.text(rtl("شرح"), left + 230, y, {
    width: right - (left + 230),
    align: "right",
  });
  y += 14;
  doc
    .moveTo(left, y)
    .lineTo(right, y)
    .strokeColor("#14212B")
    .lineWidth(0.4)
    .stroke();
  y += 8;

  const items =
    input.items.length > 0
      ? input.items
      : [
          {
            kind: "EARNING",
            label: "حقوق پایه",
            amount: input.baseSalary,
          },
        ];

  for (const item of items) {
    if (y > doc.page.height - 120) {
      doc.addPage();
      doc.font("Vazirmatn");
      y = 48;
    }
    const kindFa = KIND_LABEL_FA[item.kind] ?? item.kind;
    doc.fontSize(9);
    doc.text(amountText(item.amount, input.currency), left, y, {
      width: 120,
      align: "left",
    });
    doc.text(rtl(kindFa), left + 130, y, { width: 90, align: "right" });
    doc.text(rtl(item.label), left + 230, y, {
      width: right - (left + 230),
      align: "right",
    });
    y += 16;
  }

  y += 10;
  doc
    .moveTo(left, y)
    .lineTo(right, y)
    .strokeColor("#5FAFC4")
    .lineWidth(0.8)
    .stroke();
  y += 16;

  const totals: Array<[string, string | number]> = [
    ["حقوق پایه", input.baseSalary],
    ["جمع مزایا / ناخالص", input.grossAmount],
    ["جمع کسورات", input.deductionsTotal],
    ["بازپرداخت مساعده", input.advanceRecoveryTotal],
    ["خالص پرداختی", input.netAmount],
  ];

  for (const [label, value] of totals) {
    doc.fontSize(10);
    doc.text(amountText(value, input.currency), left, y, {
      width: 160,
      align: "left",
    });
    writeRight(doc, label, right, y, { width: 280 });
    y += 18;
  }

  y += 16;
  writeRight(
    doc,
    "این سند بر اساس اقلام ثبت‌شده در اجرای حقوق تولید شده و محاسبه مجدد نمی‌شود.",
    right,
    y,
    { fontSize: 8, width: right - left },
  );
  y += 14;
  writeRight(
    doc,
    "در صورت ابطال اجرای حقوق، فیش از دسترس کارمند خارج می‌شود.",
    right,
    y,
    { fontSize: 8, width: right - left },
  );

  if (input.notes?.trim()) {
    y += 20;
    writeRight(doc, "یادداشت:", right, y, { fontSize: 9, width: 200 });
    y += 14;
    writeRight(doc, input.notes.trim(), right, y, {
      fontSize: 9,
      width: right - left,
    });
  }

  doc.end();
  return bufferPromise;
}
