const BOM = "\uFEFF";

export function csvCell(value: unknown): string {
  let text = value == null ? "" : String(value);
  if (/^[=+@]/.test(text) || /^-\D/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replaceAll('"', '""')}"`;
}

export function csvRow(values: unknown[]): string {
  return `${values.map(csvCell).join(",")}\r\n`;
}

/** UTF-8 BOM + CRLF rows — Excel-compatible streaming CSV (payroll/ops pattern). */
export function createCsvStream(
  rows: Iterable<unknown[]>,
): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const iterator = rows[Symbol.iterator]();
  let started = false;

  return new ReadableStream<Uint8Array>({
    pull(controller) {
      if (!started) {
        controller.enqueue(encoder.encode(BOM));
        started = true;
      }
      const next = iterator.next();
      if (next.done) {
        controller.close();
        return;
      }
      controller.enqueue(encoder.encode(csvRow(next.value)));
    },
  });
}
