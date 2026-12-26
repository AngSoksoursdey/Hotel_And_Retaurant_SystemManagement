// Builds the report as a PDF, Excel or Word file. The libraries are loaded only
// when the user clicks Export, so they do not slow down the rest of the app.

export interface ReportRow {
  guest: string;
  email: string;
  room: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  times: string;
  total: number;
  paid: number;
  balance: number;
}

export interface ReportMeta {
  title: string;
  period: string;
  generated: string;
  count: number;
  total: number;
  paid: number;
  balance: number;
}

const money = (n: number) => '$' + n.toFixed(2);

const HEAD = ['Guest', 'Email', 'Room', 'Check-in', 'Check-out', 'Nights', 'Times', 'Total', 'Paid', 'Balance'];

const bodyRows = (rows: ReportRow[]): string[][] =>
  rows.map(r => [r.guest, r.email, r.room, r.checkIn, r.checkOut, String(r.nights), r.times, money(r.total), money(r.paid), money(r.balance)]);

const totalRow = (meta: ReportMeta): string[] =>
  ['Total', '', '', '', '', '', `${meta.count} booking${meta.count === 1 ? '' : 's'}`, money(meta.total), money(meta.paid), money(meta.balance)];

export async function buildExcel(rows: ReportRow[], meta: ReportMeta): Promise<Blob> {
  const XLSX = await import('xlsx');
  const sheetRows: (string | number)[][] = [
    [meta.title],
    [`Period: ${meta.period}`],
    [`Generated: ${meta.generated}`],
    [],
    HEAD,
    ...rows.map(r => [r.guest, r.email, r.room, r.checkIn, r.checkOut, r.nights, r.times, r.total, r.paid, r.balance]),
    ['Total', '', '', '', '', '', `${meta.count} booking${meta.count === 1 ? '' : 's'}`, meta.total, meta.paid, meta.balance]
  ];
  const sheet = XLSX.utils.aoa_to_sheet(sheetRows);
  sheet['!cols'] = [{ wch: 22 }, { wch: 28 }, { wch: 22 }, { wch: 14 }, { wch: 14 }, { wch: 8 }, { wch: 16 }, { wch: 12 }, { wch: 12 }, { wch: 12 }];
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'Confirmed bookings');
  const data = XLSX.write(book, { type: 'array', bookType: 'xlsx' });
  return new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export async function buildPdf(rows: ReportRow[], meta: ReportMeta): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const autoTable = (await import('jspdf-autotable')).default;

  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFontSize(18);
  doc.text(meta.title, 40, 46);
  doc.setFontSize(10);
  doc.setTextColor(110);
  doc.text(`Period: ${meta.period}`, 40, 66);
  doc.text(`Generated: ${meta.generated}`, 40, 80);

  autoTable(doc, {
    startY: 96,
    head: [HEAD],
    body: bodyRows(rows),
    foot: [totalRow(meta)],
    styles: { fontSize: 9, cellPadding: 5 },
    headStyles: { fillColor: [49, 93, 77] },
    footStyles: { fillColor: [237, 244, 236], textColor: [49, 93, 77], fontStyle: 'bold' },
    columnStyles: { 5: { halign: 'right' }, 7: { halign: 'right' }, 8: { halign: 'right' }, 9: { halign: 'right' } }
  });
  return doc.output('blob');
}

export async function buildWord(rows: ReportRow[], meta: ReportMeta): Promise<Blob> {
  const d = await import('docx');

  const cell = (text: string, opts: { bold?: boolean; right?: boolean; fill?: string; color?: string } = {}) =>
    new d.TableCell({
      shading: opts.fill ? { type: d.ShadingType.CLEAR, fill: opts.fill, color: 'auto' } : undefined,
      margins: { top: 60, bottom: 60, left: 80, right: 80 },
      children: [
        new d.Paragraph({
          alignment: opts.right ? d.AlignmentType.RIGHT : d.AlignmentType.LEFT,
          children: [new d.TextRun({ text, bold: opts.bold, size: 17, color: opts.color })]
        })
      ]
    });

  const rightCols = new Set([5, 7, 8, 9]);
  const header = new d.TableRow({
    tableHeader: true,
    children: HEAD.map((h, i) => cell(h, { bold: true, right: rightCols.has(i), fill: '315D4D', color: 'FFFFFF' }))
  });
  const body = bodyRows(rows).map(r => new d.TableRow({ children: r.map((v, i) => cell(v, { right: rightCols.has(i) })) }));
  const footer = new d.TableRow({
    children: totalRow(meta).map((v, i) => cell(v, { bold: true, right: rightCols.has(i), fill: 'EDF4EC' }))
  });

  const doc = new d.Document({
    sections: [
      {
        properties: { page: { size: { orientation: d.PageOrientation.LANDSCAPE } } },
        children: [
          new d.Paragraph({ heading: d.HeadingLevel.HEADING_1, children: [new d.TextRun({ text: meta.title, bold: true })] }),
          new d.Paragraph({ children: [new d.TextRun({ text: `Period: ${meta.period}`, color: '6B7A70' })] }),
          new d.Paragraph({ spacing: { after: 200 }, children: [new d.TextRun({ text: `Generated: ${meta.generated}`, color: '6B7A70' })] }),
          new d.Table({ width: { size: 100, type: d.WidthType.PERCENTAGE }, rows: [header, ...body, footer] })
        ]
      }
    ]
  });
  return d.Packer.toBlob(doc);
}

// Saves a Blob as a file in the browser
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}