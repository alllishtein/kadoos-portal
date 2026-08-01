/**
 * Build Persian RTL PDFs from `راهنمای کاربری/*.md` + screenshots via Playwright.
 *
 * Usage: npx tsx scripts/build-user-guide-pdfs.ts
 */
import "dotenv/config";
import fs from "fs";
import path from "path";
import { pathToFileURL } from "url";
import { chromium } from "playwright";

const ROOT = path.join(process.cwd(), "راهنمای کاربری");
const PDF_DIR = path.join(ROOT, "pdf");
const TMP_DIR = path.join(ROOT, ".pdf-tmp");

export type GuideEntry = {
  slug: string;
  titleFa: string;
  markdownFile: string;
  roleCode: string;
};

/** Canonical list — keep in sync with admin UI catalog. */
export const USER_GUIDE_ENTRIES: GuideEntry[] = [
  {
    slug: "super-admin",
    titleFa: "مدیر ارشد",
    markdownFile: "راهنمای-مدیر-ارشد.md",
    roleCode: "SUPER_ADMIN",
  },
  {
    slug: "managing-director",
    titleFa: "مدیرعامل",
    markdownFile: "راهنمای-مدیرعامل.md",
    roleCode: "MANAGING_DIRECTOR",
  },
  {
    slug: "hr-manager",
    titleFa: "مدیر منابع انسانی",
    markdownFile: "راهنمای-مدیر-منابع-انسانی.md",
    roleCode: "HR_MANAGER",
  },
  {
    slug: "finance-manager",
    titleFa: "مدیر مالی",
    markdownFile: "راهنمای-مدیر-مالی.md",
    roleCode: "FINANCE_MANAGER",
  },
  {
    slug: "accountant",
    titleFa: "حسابدار",
    markdownFile: "راهنمای-حسابدار.md",
    roleCode: "ACCOUNTANT",
  },
  {
    slug: "crm-support-agent",
    titleFa: "پشتیبان CRM",
    markdownFile: "راهنمای-پشتیبان-CRM.md",
    roleCode: "CRM_SUPPORT_AGENT",
  },
  {
    slug: "department-leader",
    titleFa: "مسئول دپارتمان",
    markdownFile: "راهنمای-مسئول-دپارتمان.md",
    roleCode: "DEPARTMENT_LEADER",
  },
  {
    slug: "operations-manager",
    titleFa: "مدیر عملیات",
    markdownFile: "راهنمای-مدیر-عملیات.md",
    roleCode: "OPERATIONS_MANAGER",
  },
  {
    slug: "field-inspector",
    titleFa: "ناظر کارگاهی",
    markdownFile: "راهنمای-ناظر-کارگاهی.md",
    roleCode: "FIELD_INSPECTOR",
  },
  {
    slug: "collaborating-engineer",
    titleFa: "مهندس همکار",
    markdownFile: "راهنمای-مهندس-همکار.md",
    roleCode: "COLLABORATING_ENGINEER",
  },
  {
    slug: "external-user",
    titleFa: "کاربر بیرونی",
    markdownFile: "راهنمای-کاربر-بیرونی.md",
    roleCode: "EXTERNAL_USER",
  },
];

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function mdInline(text: string): string {
  let t = escapeHtml(text);
  t = t.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/`([^`]+)`/g, "<code>$1</code>");
  t = t.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2">$1</a>',
  );
  return t;
}

function resolveImageSrc(mdDir: string, src: string): string {
  const cleaned = src.replace(/^\.\//, "");
  const abs = path.resolve(mdDir, cleaned);
  if (!fs.existsSync(abs)) {
    console.warn("Missing image:", abs);
    return "";
  }
  return pathToFileURL(abs).href;
}

function markdownToHtml(md: string, mdDir: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";

    // skip HTML comments
    if (line.trim().startsWith("<!--")) {
      while (i < lines.length && !(lines[i] ?? "").includes("-->")) i++;
      i++;
      continue;
    }

    const img = line.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
    if (img) {
      const src = resolveImageSrc(mdDir, img[2]!);
      if (src) {
        out.push(
          `<figure class="shot"><img src="${src}" alt="${escapeHtml(img[1] || "")}" /><figcaption>${escapeHtml(img[1] || "")}</figcaption></figure>`,
        );
      }
      i++;
      continue;
    }

    if (line.startsWith("|") && line.includes("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && (lines[i] ?? "").startsWith("|")) {
        tableLines.push(lines[i]!);
        i++;
      }
      const rows = tableLines
        .map((row) =>
          row
            .split("|")
            .slice(1, -1)
            .map((c) => c.trim()),
        )
        .filter((cells) => !cells.every((c) => /^:?-+:?$/.test(c)));
      if (rows.length > 0) {
        const [header, ...body] = rows;
        out.push('<table class="guide-table">');
        out.push(
          `<tr>${header!.map((c) => `<th>${mdInline(c)}</th>`).join("")}</tr>`,
        );
        for (const row of body) {
          out.push(
            `<tr>${row.map((c) => `<td>${mdInline(c)}</td>`).join("")}</tr>`,
          );
        }
        out.push("</table>");
      }
      continue;
    }

    if (line.startsWith("# ")) {
      out.push(`<h1>${mdInline(line.slice(2))}</h1>`);
      i++;
      continue;
    }
    if (line.startsWith("## ")) {
      out.push(`<h2>${mdInline(line.slice(3))}</h2>`);
      i++;
      continue;
    }
    if (line.startsWith("### ")) {
      out.push(`<h3>${mdInline(line.slice(4))}</h3>`);
      i++;
      continue;
    }
    if (line.startsWith("> ")) {
      out.push(`<blockquote>${mdInline(line.slice(2))}</blockquote>`);
      i++;
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i] ?? "")) {
        items.push(`<li>${mdInline((lines[i] ?? "").replace(/^\d+\.\s+/, ""))}</li>`);
        i++;
      }
      out.push(`<ol>${items.join("")}</ol>`);
      continue;
    }
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && (lines[i] ?? "").startsWith("- ")) {
        items.push(`<li>${mdInline((lines[i] ?? "").slice(2))}</li>`);
        i++;
      }
      out.push(`<ul>${items.join("")}</ul>`);
      continue;
    }
    if (line.trim() === "") {
      i++;
      continue;
    }
    out.push(`<p>${mdInline(line)}</p>`);
    i++;
  }
  return out.join("\n");
}

function wrapDocument(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 18mm 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Vazirmatn", Tahoma, sans-serif;
      font-size: 11pt;
      line-height: 1.75;
      color: #1a1a1a;
      direction: rtl;
      text-align: right;
      margin: 0;
      padding: 8px 4px;
    }
    h1 { font-size: 20pt; margin: 0 0 16px; border-bottom: 2px solid #222; padding-bottom: 8px; }
    h2 { font-size: 14pt; margin: 22px 0 10px; color: #111; }
    h3 { font-size: 12pt; margin: 16px 0 8px; }
    p { margin: 0 0 10px; }
    ul, ol { margin: 0 0 12px; padding-right: 22px; padding-left: 0; }
    li { margin-bottom: 4px; }
    blockquote {
      margin: 12px 0;
      padding: 8px 12px;
      border-right: 3px solid #444;
      background: #f6f4ef;
    }
    code {
      font-family: ui-monospace, monospace;
      font-size: 0.9em;
      background: #f0eee8;
      padding: 1px 4px;
      direction: ltr;
      unicode-bidi: isolate;
    }
    table.guide-table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0 16px;
      font-size: 10pt;
    }
    table.guide-table th, table.guide-table td {
      border: 1px solid #ccc;
      padding: 6px 8px;
      vertical-align: top;
    }
    table.guide-table th { background: #eeeae2; }
    figure.shot {
      margin: 14px 0 18px;
      page-break-inside: avoid;
    }
    figure.shot img {
      width: 100%;
      max-height: 420px;
      object-fit: contain;
      border: 1px solid #ccc;
      background: #fafafa;
    }
    figcaption {
      font-size: 9pt;
      color: #555;
      margin-top: 4px;
      text-align: center;
    }
    .meta {
      font-size: 9pt;
      color: #666;
      margin-bottom: 20px;
    }
  </style>
</head>
<body>
  <p class="meta">راهنمای کاربری پورتال کادوس — ${escapeHtml(title)}</p>
  ${body}
</body>
</html>`;
}

async function buildOne(
  browser: Awaited<ReturnType<typeof chromium.launch>>,
  entry: GuideEntry,
) {
  const mdPath = path.join(ROOT, entry.markdownFile);
  if (!fs.existsSync(mdPath)) {
    throw new Error(`Missing markdown: ${mdPath}`);
  }
  const md = fs.readFileSync(mdPath, "utf8");
  const body = markdownToHtml(md, ROOT);
  const html = wrapDocument(entry.titleFa, body);
  const htmlPath = path.join(TMP_DIR, `${entry.slug}.html`);
  fs.writeFileSync(htmlPath, html, "utf8");

  const page = await browser.newPage();
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
  // wait for webfont
  await page.waitForTimeout(1500);
  const pdfPath = path.join(PDF_DIR, `${entry.slug}.pdf`);
  await page.pdf({
    path: pdfPath,
    format: "A4",
    printBackground: true,
    margin: { top: "16mm", bottom: "16mm", left: "12mm", right: "12mm" },
  });
  await page.close();
  console.log("PDF", pdfPath);
}

async function buildIndexPdf(
  browser: Awaited<ReturnType<typeof chromium.launch>>,
) {
  const rows = USER_GUIDE_ENTRIES.map(
    (e, idx) =>
      `<tr><td>${idx + 1}</td><td>${escapeHtml(e.titleFa)}</td><td><code>${e.roleCode}</code></td><td>${e.slug}.pdf</td></tr>`,
  ).join("");
  const body = `
    <h1>فهرست راهنماهای کاربری</h1>
    <p>این مجموعه فقط برای مدیر ارشد پلتفرم در دسترس است. هر فایل PDF راهنمای یک نقش سیستمی به‌همراه تصاویر واقعی رابط کاربری است.</p>
    <table class="guide-table">
      <tr><th>#</th><th>نقش</th><th>کد</th><th>فایل</th></tr>
      ${rows}
    </table>
  `;
  const html = wrapDocument("فهرست راهنماها", body);
  const htmlPath = path.join(TMP_DIR, "index.html");
  fs.writeFileSync(htmlPath, html, "utf8");
  const page = await browser.newPage();
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const pdfPath = path.join(PDF_DIR, "index.pdf");
  await page.pdf({
    path: pdfPath,
    format: "A4",
    printBackground: true,
    margin: { top: "16mm", bottom: "16mm", left: "12mm", right: "12mm" },
  });
  await page.close();
  console.log("PDF", pdfPath);
}

async function main() {
  fs.mkdirSync(PDF_DIR, { recursive: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  try {
    await buildIndexPdf(browser);
    for (const entry of USER_GUIDE_ENTRIES) {
      await buildOne(browser, entry);
    }
  } finally {
    await browser.close();
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
  console.log("Done. PDFs in", PDF_DIR);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
