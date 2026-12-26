export interface RestaurantReportRow {
  cardId: string;
  customer: string;
  foods: string;
  total: number;
  paid: number;
  balance: number;
  status: string;
  date: string;
}

export interface StatusSummary {
  status: string;
  count: number;
  total: number;
  paid: number;
  balance: number;
}

export interface RestaurantReportMeta {
  title: string;
  period: string;
  totalSales: number;
  totalReceived: number;
  totalBalance: number;
  summary: StatusSummary[];
}

const SUM_HEAD = ['Status', 'Cards', 'Total', 'Received', 'Balance'];
const HEAD = ['Card ID', 'Customer', 'Foods', 'Total', 'Received', 'Balance', 'Status', 'Date'];
const money = (n: number) => '$' + Number(n || 0).toFixed(2);
const sumLines = (meta: RestaurantReportMeta, count: number) => [
  ...meta.summary.map((x) => [x.status, String(x.count), money(x.total), money(x.paid), money(x.balance)]),
  ['Grand total', String(count), money(meta.totalSales), money(meta.totalReceived), money(meta.totalBalance)],
];
const toLine = (r: RestaurantReportRow) => [
  r.cardId, r.customer, r.foods, money(r.total), money(r.paid), money(r.balance), r.status, r.date,
];

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function buildExcel(rows: RestaurantReportRow[], meta: RestaurantReportMeta): Promise<Blob> {
  const XLSX: any = await import('xlsx');
  const data: (string | number)[][] = [
    [meta.title],
    [meta.period],
    [],
    HEAD,
    ...rows.map((r) => [r.cardId, r.customer, r.foods, r.total, r.paid, r.balance, r.status, r.date]),
    [],
    ['', '', 'Totals', meta.totalSales, meta.totalReceived, meta.totalBalance, '', ''],
    [],
    ['Grand total by status'],
    SUM_HEAD,
    ...meta.summary.map((x) => [x.status, x.count, x.total, x.paid, x.balance]),
    ['Grand total', rows.length, meta.totalSales, meta.totalReceived, meta.totalBalance],
  ];
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = [{ wch: 10 }, { wch: 22 }, { wch: 46 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 20 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Restaurant');
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

export async function buildPdf(rows: RestaurantReportRow[], meta: RestaurantReportMeta): Promise<Blob> {
  const jsPdfModule: any = await import('jspdf');
  const autoTableModule: any = await import('jspdf-autotable');
  const JsPDF = jsPdfModule.jsPDF || jsPdfModule.default;
  const autoTable = autoTableModule.default || autoTableModule.autoTable;
  const doc = new JsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFontSize(16);
  doc.text(meta.title, 40, 40);
  doc.setFontSize(10);
  doc.text(meta.period, 40, 58);
  doc.text(
    `Total sales ${money(meta.totalSales)}   Received ${money(meta.totalReceived)}   Balance due ${money(meta.totalBalance)}`,
    40, 74
  );
  autoTable(doc, {
    startY: 90,
    head: [HEAD],
    body: rows.map(toLine),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [49, 93, 77] },
    columnStyles: { 3: { halign: 'right' }, 4: { halign: 'right' }, 5: { halign: 'right' } },
  });
  const y = ((doc as any).lastAutoTable?.finalY ?? 120) + 24;
  doc.setFontSize(12);
  doc.text('Grand total by status', 40, y);
  autoTable(doc, {
    startY: y + 8,
    head: [SUM_HEAD],
    body: sumLines(meta, rows.length),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [49, 93, 77] },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' } },
    tableWidth: 420,
    didParseCell: (data: any) => {
      if (data.section === 'body' && data.row.index === meta.summary.length) data.cell.styles.fontStyle = 'bold';
    },
  });
  return doc.output('blob');
}

export async function buildWord(rows: RestaurantReportRow[], meta: RestaurantReportMeta): Promise<Blob> {
  const d: any = await import('docx');
  const cell = (text: string, bold = false) =>
    new d.TableCell({
      children: [new d.Paragraph({ children: [new d.TextRun({ text: String(text), bold, size: 18 })] })],
    });
  const table = new d.Table({
    width: { size: 100, type: d.WidthType.PERCENTAGE },
    rows: [
      new d.TableRow({ children: HEAD.map((h) => cell(h, true)) }),
      ...rows.map((r) => new d.TableRow({ children: toLine(r).map((t) => cell(t)) })),
    ],
  });
  const summaryTable = new d.Table({
    width: { size: 60, type: d.WidthType.PERCENTAGE },
    rows: [
      new d.TableRow({ children: SUM_HEAD.map((h) => cell(h, true)) }),
      ...sumLines(meta, rows.length).map(
        (line, i) => new d.TableRow({ children: line.map((t) => cell(t, i === meta.summary.length)) })
      ),
    ],
  });
  const doc = new d.Document({
    sections: [
      {
        properties: { page: { size: { orientation: d.PageOrientation.LANDSCAPE } } },
        children: [
          new d.Paragraph({ children: [new d.TextRun({ text: meta.title, bold: true, size: 32 })] }),
          new d.Paragraph({ children: [new d.TextRun({ text: meta.period, size: 20 })] }),
          new d.Paragraph({
            children: [
              new d.TextRun({
                text: `Total sales ${money(meta.totalSales)} | Received ${money(meta.totalReceived)} | Balance due ${money(meta.totalBalance)}`,
                size: 20,
              }),
            ],
          }),
          new d.Paragraph({ text: '' }),
          table,
          new d.Paragraph({ text: '' }),
          new d.Paragraph({ children: [new d.TextRun({ text: 'Grand total by status', bold: true, size: 24 })] }),
          summaryTable,
        ],
      },
    ],
  });
  return d.Packer.toBlob(doc);
}