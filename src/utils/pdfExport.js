// Zero-dependency pure-JS PDF 1.4 generator for Trackademy Attendance Reports

function asciiSafe(value) {
  return String(value ?? "")
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, "|")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function truncateText(text, maxChars) {
  const s = String(text ?? "").trim();
  if (s.length <= maxChars) return s;
  return `${s.slice(0, Math.max(0, maxChars - 3))}...`;
}

/**
 * Generates and downloads a valid multi-page A4 PDF report.
 * @param {Object} options
 * @param {string} options.filename
 * @param {string} options.title
 * @param {string} [options.subtitle]
 * @param {Array<{label: string, value: string}>} [options.meta]
 * @param {Array<{label: string, value: string}>} [options.summary]
 * @param {Array<{header: string, width: number, align?: 'left'|'center'|'right'}>} options.columns
 * @param {Array<Array<string|number>>} options.rows
 */
export function exportAttendancePdf({
  filename = "Trackademy_Attendance_Report.pdf",
  title = "Trackademy Attendance Report",
  subtitle = "",
  meta = [],
  summary = [],
  columns = [],
  rows = [],
}) {
  const PAGE_W = 595; // A4 portrait points
  const PAGE_H = 842;
  const MARGIN_X = 36;
  const CONTENT_W = PAGE_W - MARGIN_X * 2; // 523 pt

  const totalWeight = columns.reduce((acc, c) => acc + (c.width || 1), 0) || 1;
  const colWidths = columns.map((c) => ((c.width || 1) / totalWeight) * CONTENT_W);

  const pages = [];
  let ops = [];
  let y = PAGE_H - 42;

  const pushText = (text, x, posY, size = 10, bold = false, rgb = "0.1 0.12 0.18") => {
    const font = bold ? "F2" : "F1";
    ops.push(`BT /${font} ${size} Tf ${rgb} rg ${x.toFixed(2)} ${posY.toFixed(2)} Td (${asciiSafe(text)}) Tj ET`);
  };

  const pushRect = (x, posY, w, h, fillRgb, strokeRgb = null) => {
    if (strokeRgb) {
      ops.push(`${fillRgb} rg ${strokeRgb} RG 0.6 w ${x.toFixed(2)} ${posY.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re B`);
    } else {
      ops.push(`${fillRgb} rg ${x.toFixed(2)} ${posY.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
    }
  };

  const pushLine = (x1, y1, x2, y2, strokeRgb = "0.85 0.88 0.92") => {
    ops.push(`${strokeRgb} RG 0.6 w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  };

  const drawHeader = (isContinuation = false) => {
    y = PAGE_H - 36;
    // Brand Header Band
    pushRect(MARGIN_X, y - 46, CONTENT_W, 46, "0.46 0.34 0.96");
    pushText("TRACKADEMY ACADEMIC ERP", MARGIN_X + 14, y - 18, 9, true, "0.92 0.90 1.0");
    pushText(isContinuation ? `${title} (Continued)` : title, MARGIN_X + 14, y - 35, 14, true, "1 1 1");
    const generatedStr = new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    pushText(`Generated: ${generatedStr}`, PAGE_W - MARGIN_X - 120, y - 18, 8.5, false, "0.92 0.90 1.0");
    y -= 60;

    if (!isContinuation && subtitle) {
      pushText(truncateText(subtitle, 95), MARGIN_X, y, 10, false, "0.35 0.40 0.48");
      y -= 18;
    }

    if (!isContinuation && meta.length > 0) {
      const boxRows = Math.ceil(meta.length / 2);
      const boxH = boxRows * 18 + 14;
      pushRect(MARGIN_X, y - boxH, CONTENT_W, boxH, "0.97 0.98 1.0", "0.88 0.90 0.95");
      meta.forEach((m, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const mx = MARGIN_X + 12 + col * (CONTENT_W / 2);
        const my = y - 17 - row * 18;
        pushText(`${m.label}:`, mx, my, 8.5, true, "0.38 0.42 0.50");
        pushText(truncateText(m.value, 36), mx + 86, my, 8.5, false, "0.10 0.14 0.22");
      });
      y -= boxH + 12;
    }

    if (!isContinuation && summary.length > 0) {
      const cardGap = 8;
      const cardW = (CONTENT_W - cardGap * (summary.length - 1)) / summary.length;
      const cardH = 38;
      summary.forEach((s, idx) => {
        const cx = MARGIN_X + idx * (cardW + cardGap);
        pushRect(cx, y - cardH, cardW, cardH, "0.95 0.94 1.0", "0.86 0.82 0.98");
        pushText(truncateText(s.label, 22), cx + 10, y - 14, 8, false, "0.42 0.45 0.55");
        pushText(truncateText(s.value, 18), cx + 10, y - 29, 12, true, "0.36 0.22 0.88");
      });
      y -= cardH + 14;
    }
  };

  const drawTableHeader = () => {
    const rowH = 24;
    pushRect(MARGIN_X, y - rowH, CONTENT_W, rowH, "0.93 0.92 0.99", "0.84 0.82 0.94");
    let cx = MARGIN_X;
    columns.forEach((col, i) => {
      const w = colWidths[i];
      const maxChars = Math.max(4, Math.floor((w - 10) / 5.2));
      pushText(truncateText(col.header, maxChars), cx + 6, y - 15, 8.5, true, "0.30 0.20 0.72");
      cx += w;
    });
    y -= rowH;
  };

  drawHeader(false);
  drawTableHeader();

  const ROW_H = 21;
  const BOTTOM_LIMIT = 48;

  if (rows.length === 0) {
    pushRect(MARGIN_X, y - 28, CONTENT_W, 28, "0.99 0.99 1.0", "0.88 0.90 0.94");
    pushText("No attendance records available for the selected criteria.", MARGIN_X + 12, y - 17, 9, false, "0.45 0.48 0.55");
    y -= 28;
  } else {
    rows.forEach((row, rIdx) => {
      if (y - ROW_H < BOTTOM_LIMIT) {
        pages.push(ops.join("\n"));
        ops = [];
        drawHeader(true);
        drawTableHeader();
      }
      if (rIdx % 2 === 1) {
        pushRect(MARGIN_X, y - ROW_H, CONTENT_W, ROW_H, "0.98 0.985 0.995");
      }
      pushLine(MARGIN_X, y - ROW_H, MARGIN_X + CONTENT_W, y - ROW_H, "0.91 0.93 0.96");
      let cx = MARGIN_X;
      columns.forEach((col, cIdx) => {
        const w = colWidths[cIdx];
        const cellVal = row[cIdx] ?? "-";
        const maxChars = Math.max(4, Math.floor((w - 10) / 4.8));
        const text = truncateText(String(cellVal), maxChars);
        let color = "0.14 0.17 0.24";
        if (text === "Absent" || text.startsWith("Low")) color = "0.78 0.14 0.18";
        else if (text === "Present" || text === "Regular") color = "0.06 0.54 0.30";
        pushText(text, cx + 6, y - 14, 8.5, false, color);
        cx += w;
      });
      y -= ROW_H;
    });
  }

  pages.push(ops.join("\n"));

  // Append footers with page numbers
  const totalPages = pages.length;
  const finalizedStreams = pages.map((stream, i) => {
    const footer = [
      `0.88 0.90 0.94 RG 0.6 w ${MARGIN_X} 34 m ${PAGE_W - MARGIN_X} 34 l S`,
      `BT /F1 8 Tf 0.48 0.52 0.58 rg ${MARGIN_X} 22 Td (Trackademy Faculty Attendance System - Official Generated Report) Tj ET`,
      `BT /F1 8 Tf 0.48 0.52 0.58 rg ${PAGE_W - MARGIN_X - 55} 22 Td (Page ${i + 1} of ${totalPages}) Tj ET`,
    ].join("\n");
    return `${stream}\n${footer}`;
  });

  // Assemble PDF objects
  const objects = [];
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold
  objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

  const pageObjIds = [];
  let nextObjId = 5;
  finalizedStreams.forEach(() => {
    pageObjIds.push(nextObjId);
    nextObjId += 2; // page obj + content stream obj
  });

  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${totalPages} >>\nendobj\n`
  );
  objects.push("3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n");
  objects.push("4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n");

  finalizedStreams.forEach((stream, idx) => {
    const pageId = pageObjIds[idx];
    const contentId = pageId + 1;
    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentId} 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    );
  });

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
