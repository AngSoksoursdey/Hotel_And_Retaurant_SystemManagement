import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { IconComponent } from '../shared/icon.component';
import { ReportMeta, ReportRow, buildExcel, buildPdf, buildWord, downloadBlob } from '../core/report-export';

interface BookingRow {
  _id: string;
  guestName: string;
  email: string;
  room: { _id: string; number: string; name: string; rate: number } | null;
  checkIn: string;
  checkOut: string;
  nights: number;
  status: 'pending' | 'confirmed' | 'rejected';
  checkInTime?: string;
  checkOutTime?: string;
  total: number;
  paid: number;
  balance: number;
  paymentStatus: 'unpaid' | 'partial' | 'paid';
}

type ExportType = 'pdf' | 'xlsx' | 'docx';

@Component({
  selector: 'luma-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  template: `
    <div class="page-wrap">
      <div class="page-heading">
        <div>
          <div class="eyebrow">INSIGHTS</div>
          <h1>Hotel reports</h1>
          <p>Confirmed bookings with the amount received from each customer.</p>
        </div>
        <div class="heading-actions">
          <div class="export-wrap">
            <button class="button button-primary" type="button" [disabled]="!filteredRows.length || exporting" (click)="exportOpen = !exportOpen">
              <luma-icon name="external" size="15"/> {{ exporting ? 'Preparing...' : 'Export report' }}
            </button>
            <div class="export-menu" *ngIf="exportOpen">
              <button type="button" (click)="doExport('pdf')"><b>PDF</b><small>Print-ready document</small></button>
              <button type="button" (click)="doExport('xlsx')"><b>Excel</b><small>Spreadsheet (.xlsx)</small></button>
              <button type="button" (click)="doExport('docx')"><b>Word</b><small>Document (.docx)</small></button>
            </div>
          </div>
        </div>
      </div>
      <div class="menu-scrim" *ngIf="exportOpen" (click)="exportOpen = false"></div>

      <div class="summary-row">
        <div class="summary-card"><span class="summary-icon"><luma-icon name="check" size="18"/></span><span><b>{{ filteredRows.length }}</b><small>Confirmed bookings</small></span></div>
        <div class="summary-card"><span class="summary-icon"><luma-icon name="receipt" size="18"/></span><span><b>{{ totalBilled | currency:'USD':'symbol':'1.2-2' }}</b><small>Total billed</small></span></div>
        <div class="summary-card"><span class="summary-icon warm"><luma-icon name="chart" size="18"/></span><span><b>{{ totalPaid | currency:'USD':'symbol':'1.2-2' }}</b><small>Amount received</small></span></div>
      </div>

      <section class="panel">
        <div class="toolbar">
          <div class="search"><luma-icon name="search" size="16"/><input type="search" [(ngModel)]="searchTerm" placeholder="Search guest, email or room..." aria-label="Search report"></div>
          <div class="dates">
            <label>FROM <input type="date" [(ngModel)]="fromDate" aria-label="From date"></label>
            <label>TO <input type="date" [(ngModel)]="toDate" [min]="fromDate" aria-label="To date"></label>
            <button class="clear" type="button" *ngIf="fromDate || toDate" (click)="fromDate = ''; toDate = ''">Clear dates</button>
          </div>
        </div>

        <p class="load-error" *ngIf="error">{{ error }}</p>

        <div class="table-scroll">
          <table>
            <thead>
              <tr><th>GUEST</th><th>ROOM</th><th>CHECK-IN</th><th>CHECK-OUT</th><th class="num">NIGHTS</th><th class="num">TOTAL</th><th class="num">AMOUNT RECEIVED</th><th class="num">BALANCE</th><th>PAYMENT</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let r of filteredRows">
                <td><b class="strong">{{ r.guestName }}</b><small class="sub">{{ r.email }}</small></td>
                <td>{{ r.room ? r.room.name + ' · ' + r.room.number : '—' }}</td>
                <td>{{ r.checkIn | date:'d MMM y':'UTC' }}<small class="sub" *ngIf="r.checkInTime">{{ r.checkInTime }}</small></td>
                <td>{{ r.checkOut | date:'d MMM y':'UTC' }}<small class="sub" *ngIf="r.checkOutTime">{{ r.checkOutTime }}</small></td>
                <td class="num">{{ r.nights }}</td>
                <td class="num">{{ r.total | currency:'USD':'symbol':'1.2-2' }}</td>
                <td class="num strong-num">{{ r.paid | currency:'USD':'symbol':'1.2-2' }}</td>
                <td class="num">{{ r.balance | currency:'USD':'symbol':'1.2-2' }}</td>
                <td><span class="status-pill" [ngClass]="r.paymentStatus">{{ r.paymentStatus | titlecase }}</span></td>
              </tr>
              <tr *ngIf="filteredRows.length === 0"><td colspan="9" class="empty">No confirmed bookings for this selection.</td></tr>
            </tbody>
            <tfoot *ngIf="filteredRows.length">
              <tr><td colspan="5">Total</td><td class="num">{{ totalBilled | currency:'USD':'symbol':'1.2-2' }}</td><td class="num">{{ totalPaid | currency:'USD':'symbol':'1.2-2' }}</td><td class="num">{{ totalBalance | currency:'USD':'symbol':'1.2-2' }}</td><td></td></tr>
            </tfoot>
          </table>
        </div>
        <div class="table-footer">Showing {{ filteredRows.length }} of {{ confirmed.length }} confirmed bookings</div>
      </section>

      <div class="toast" *ngIf="toast"><luma-icon name="check" size="15"/> {{ toast }} <button type="button" (click)="toast = ''">×</button></div>
    </div>
  `,
  styles: [`
    :host{display:block}
    .page-wrap{max-width:1500px;margin:0 auto}
    .page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:22px}
    .eyebrow{font-size:11px;letter-spacing:.2em;color:#a28c68;font-weight:800}
    .page-heading h1{font:600 clamp(30px,3vw,38px)/1.2 Manrope;letter-spacing:-.055em;color:#293e33;margin:9px 0 6px}
    .page-heading p{font-size:14px;color:#89958b;margin:0}
    .heading-actions{display:flex;gap:9px;flex:none}
    .button{border:0;border-radius:4px;padding:13px 18px;display:inline-flex;align-items:center;justify-content:center;gap:8px;font:700 12px 'DM Sans';cursor:pointer;white-space:nowrap}
    .button-primary{background:#315d4d;color:#fff;box-shadow:0 4px 9px rgba(49,93,77,.12)}
    .button:disabled{opacity:.45;cursor:not-allowed}
    .export-wrap{position:relative;z-index:21}
    .export-menu{position:absolute;right:0;top:calc(100% + 8px);width:230px;background:#fff;border:1px solid #ebeee7;border-radius:6px;box-shadow:0 14px 30px rgba(27,50,38,.14);padding:6px}
    .export-menu button{display:block;width:100%;text-align:left;border:0;background:transparent;padding:11px 12px;border-radius:4px;cursor:pointer}
    .export-menu button:hover{background:#f4f6f2}
    .export-menu b{display:block;font-size:13px;color:#315d4d}
    .export-menu small{display:block;font-size:11px;color:#98a397;margin-top:3px}
    .menu-scrim{position:fixed;inset:0;z-index:20}
    .summary-row{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:14px}
    .summary-card,.panel{background:#fff;border:1px solid #edf0e9;box-shadow:0 3px 13px rgba(30,53,39,.025);border-radius:6px}
    .summary-card{display:flex;align-items:center;gap:14px;padding:16px 18px;min-height:74px}
    .summary-icon{width:36px;height:36px;border-radius:10px;background:#eaf1e9;color:#69876b;display:grid;place-items:center;flex:none}
    .summary-icon.warm{background:#f4efe5;color:#aa9169}
    .summary-card b,.summary-card small{display:block}
    .summary-card b{font:700 22px Manrope;color:#3d5344}
    .summary-card small{font-size:12px;color:#98a397;margin-top:3px}
    .panel{overflow:hidden}
    .toolbar{padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #edf0e9;flex-wrap:wrap}
    .search{height:42px;width:min(320px,100%);display:flex;align-items:center;gap:8px;border:1px solid #e9ede6;border-radius:4px;padding:0 12px;color:#a2ada2}
    .search input{border:0;outline:0;min-width:0;width:100%;font:13px 'DM Sans';color:#415548;background:transparent}
    .dates{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
    .dates label{display:flex;align-items:center;gap:8px;font-size:10px;letter-spacing:.14em;font-weight:800;color:#7c8b7d}
    .dates input{border:1px solid #e9ede7;background:#fff;color:#516556;padding:10px 12px;border-radius:4px;font:12px 'DM Sans';outline:none}
    .clear{border:0;background:none;color:#527a65;font:700 12px 'DM Sans';cursor:pointer;text-decoration:underline}
    .load-error{color:#b17b68;font-size:13px;margin:14px 18px 0}
    .table-scroll{overflow-x:auto}
    table{border-collapse:collapse;width:100%;min-width:980px}
    th{text-align:left;background:#fafbf8;color:#9aa59a;font-size:10px;letter-spacing:.13em;font-weight:800;padding:14px 12px;border-top:1px solid #f0f2ed;border-bottom:1px solid #f0f2ed}
    td{padding:16px 12px;color:#718075;font-size:13px;border-bottom:1px solid #f1f3ee;white-space:nowrap;vertical-align:middle}
    th:first-child,td:first-child{padding-left:18px}
    th.num,td.num{text-align:right}
    tfoot td{background:#f4f8f2;color:#315d4d;font-weight:700;border-bottom:0;padding-top:14px;padding-bottom:14px}
    .strong-num{font-weight:700;color:#435c4b}
    .strong{display:block;color:#43574a;font-size:14px}
    .sub{display:block;font-size:11px;color:#a0aaa0;margin-top:4px}
    .empty{text-align:center;padding:32px;color:#9aa59a}
    .table-footer{padding:14px 18px;color:#99a49a;font-size:12px}
    .status-pill{display:inline-flex;align-items:center;gap:5px;border-radius:20px;padding:6px 11px;font-size:11px;font-weight:700;background:#eef3ec;color:#66826a}
    .status-pill:before{content:'';width:4px;height:4px;border-radius:50%;background:currentColor}
    .status-pill.paid{background:#edf4ec;color:#618369}
    .status-pill.partial{background:#f7f0e5;color:#a98958}
    .status-pill.unpaid{background:#f7ece8;color:#b17b68}
    .toast{position:fixed;right:25px;bottom:25px;z-index:50;background:#203c30;color:#fff;border-radius:5px;padding:13px 16px;box-shadow:0 12px 28px rgba(24,47,35,.2);display:flex;align-items:center;gap:9px;font-size:13px}
    .toast button{border:0;background:transparent;color:#d9e2d8;font-size:17px;margin-left:9px;cursor:pointer}
    @media(max-width:680px){.page-heading{align-items:flex-start;flex-direction:column}.summary-row{grid-template-columns:1fr}.search{width:100%}}
  `]
})
export class ReportsComponent implements OnInit {
  private api = inject(ApiService);

  rows: BookingRow[] = [];
  searchTerm = '';
  fromDate = '';
  toDate = '';
  error = '';
  toast = '';
  exportOpen = false;
  exporting = false;

  ngOnInit(): void {
    this.api.get<BookingRow[]>('payments').subscribe({
      next: list => this.rows = list,
      error: () => this.error = 'Could not load the report. Please sign in again.'
    });
  }

  get confirmed(): BookingRow[] { return this.rows.filter(r => r.status === 'confirmed'); }

  // Confirmed bookings that match the search and the check-in date range
  get filteredRows(): BookingRow[] {
    const term = this.searchTerm.toLowerCase().trim();
    return this.confirmed.filter(r => {
      const day = r.checkIn.slice(0, 10);
      const text = `${r.guestName} ${r.email} ${r.room?.number ?? ''} ${r.room?.name ?? ''}`.toLowerCase();
      return (!term || text.includes(term))
        && (!this.fromDate || day >= this.fromDate)
        && (!this.toDate || day <= this.toDate);
    });
  }

  get totalBilled(): number { return this.filteredRows.reduce((s, r) => s + r.total, 0); }
  get totalPaid(): number { return this.filteredRows.reduce((s, r) => s + r.paid, 0); }
  get totalBalance(): number { return this.filteredRows.reduce((s, r) => s + r.balance, 0); }

  private fmt(iso: string): string {
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  }

  private get periodText(): string {
    if (this.fromDate && this.toDate) return `${this.fmt(this.fromDate)} to ${this.fmt(this.toDate)} (check-in dates)`;
    if (this.fromDate) return `From ${this.fmt(this.fromDate)} (check-in dates)`;
    if (this.toDate) return `Up to ${this.fmt(this.toDate)} (check-in dates)`;
    return 'All dates';
  }

  async doExport(type: ExportType): Promise<void> {
    this.exportOpen = false;
    if (!this.filteredRows.length || this.exporting) return;
    this.exporting = true;

    const data: ReportRow[] = this.filteredRows.map(r => ({
      guest: r.guestName,
      email: r.email,
      room: r.room ? `${r.room.name} · ${r.room.number}` : '—',
      checkIn: this.fmt(r.checkIn),
      checkOut: this.fmt(r.checkOut),
      nights: r.nights,
      times: r.checkInTime && r.checkOutTime ? `${r.checkInTime} → ${r.checkOutTime}` : '—',
      total: r.total,
      paid: r.paid,
      balance: r.balance
    }));
    const meta: ReportMeta = {
      title: 'Confirmed bookings report',
      period: this.periodText,
      generated: new Date().toLocaleString('en-GB'),
      count: data.length,
      total: this.totalBilled,
      paid: this.totalPaid,
      balance: this.totalBalance
    };

    try {
      const blob = type === 'pdf' ? await buildPdf(data, meta)
        : type === 'xlsx' ? await buildExcel(data, meta)
        : await buildWord(data, meta);
      const stamp = new Date().toISOString().slice(0, 10);
      downloadBlob(blob, `confirmed-bookings-${stamp}.${type}`);
      this.showToast(`${type.toUpperCase()} report downloaded.`);
    } catch {
      this.showToast('Could not create the file. Please try again.');
    } finally {
      this.exporting = false;
    }
  }

  private showToast(message: string): void {
    this.toast = message;
    setTimeout(() => this.toast = '', 3500);
  }
}