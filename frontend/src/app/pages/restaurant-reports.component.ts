import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import {
  buildExcel,
  buildPdf,
  buildWord,
  downloadBlob,
  RestaurantReportMeta,
  RestaurantReportRow,
  StatusSummary,
} from '../core/restaurant-report-export';

type PayStatus = 'paid' | 'partial' | 'unpaid';

interface Card {
  _id: string;
  cardId: string;
  customerName: string;
  items: { foodName: string; price: number; qty: number; amount: number }[];
  total: number;
  paid: number;
  balance: number;
  paymentStatus: PayStatus;
  docDate: string;
}

@Component({
  selector: 'luma-restaurant-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page">
      <header class="head">
        <div>
          <p class="eyebrow">Restaurant</p>
          <h1>Report</h1>
          <p class="sub">Food cards with the amount received from customers.</p>
        </div>
        <div class="exports">
          <button class="btn" [disabled]="!rows().length || exporting()" (click)="export('pdf')">Export PDF</button>
          <button class="btn" [disabled]="!rows().length || exporting()" (click)="export('excel')">Export Excel</button>
          <button class="btn" [disabled]="!rows().length || exporting()" (click)="export('word')">Export Word</button>
        </div>
      </header>

      @if (message()) { <div class="msg err">{{ message() }}</div> }

      <div class="stats">
        <div class="stat"><span>Cards</span><strong>{{ rows().length }}</strong></div>
        <div class="stat"><span>Total sales</span><strong>{{ totalSales() | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></div>
        <div class="stat good"><span>Amount received</span><strong>{{ totalReceived() | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></div>
        <div class="stat warn"><span>Balance due</span><strong>{{ totalBalance() | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></div>
      </div>

      <h2 class="sec">Grand total by status</h2>
      <div class="table-wrap small">
        <table>
          <thead>
            <tr><th>Status</th><th class="num">Cards</th><th class="num">Total</th><th class="num">Received</th><th class="num">Balance</th></tr>
          </thead>
          <tbody>
            @for (x of summary(); track x.status) {
              <tr>
                <td><span class="pill" [ngClass]="x.status.toLowerCase()">{{ x.status }}</span></td>
                <td class="num">{{ x.count }}</td>
                <td class="num">{{ x.total | currency: 'USD' : 'symbol' : '1.0-2' }}</td>
                <td class="num">{{ x.paid | currency: 'USD' : 'symbol' : '1.0-2' }}</td>
                <td class="num">{{ x.balance | currency: 'USD' : 'symbol' : '1.0-2' }}</td>
              </tr>
            }
            <tr class="grand">
              <td>Grand total</td>
              <td class="num">{{ filtered().length }}</td>
              <td class="num">{{ totalSales() | currency: 'USD' : 'symbol' : '1.0-2' }}</td>
              <td class="num">{{ totalReceived() | currency: 'USD' : 'symbol' : '1.0-2' }}</td>
              <td class="num">{{ totalBalance() | currency: 'USD' : 'symbol' : '1.0-2' }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 class="sec">All orders</h2>
      <div class="bar">
        <div><label>From</label><input type="date" [ngModel]="from()" (ngModelChange)="from.set($event)" /></div>
        <div><label>To</label><input type="date" [ngModel]="to()" (ngModelChange)="to.set($event)" /></div>
        <div>
          <label>Status</label>
          <select [ngModel]="status()" (ngModelChange)="status.set($event)">
            <option value="all">All statuses</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="unpaid">Unpaid</option>
          </select>
        </div>
        <div class="grow">
          <label>Search</label>
          <input type="text" placeholder="Card ID or customer..." [ngModel]="search()" (ngModelChange)="search.set($event)" />
        </div>
        <button class="ghost" (click)="clear()">Clear</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Card ID</th><th>Customer</th><th>Foods</th>
              <th class="num">Total</th><th class="num">Received</th><th class="num">Balance</th>
              <th>Status</th><th>Date</th>
            </tr>
          </thead>
          <tbody>
            @for (r of filtered(); track r._id) {
              <tr>
                <td><strong>{{ r.cardId }}</strong></td>
                <td>{{ r.customerName }}</td>
                <td class="foods">{{ foodsText(r) }}</td>
                <td class="num">{{ r.total | currency: 'USD' : 'symbol' : '1.0-2' }}</td>
                <td class="num">{{ r.paid | currency: 'USD' : 'symbol' : '1.0-2' }}</td>
                <td class="num">{{ r.balance | currency: 'USD' : 'symbol' : '1.0-2' }}</td>
                <td><span class="pill" [ngClass]="r.paymentStatus">{{ label(r.paymentStatus) }}</span></td>
                <td>{{ r.docDate | date: 'dd MMM yyyy, HH:mm' }}</td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="muted">{{ loading() ? 'Loading...' : 'No cards match the filters.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [`
    .page { padding: 28px; font-family: 'DM Sans', sans-serif; color: #203a31; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
    .eyebrow { margin: 0; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: #2f4238; }
    h1 { margin: 4px 0; font: 700 30px 'Manrope', sans-serif; }
    .sub, .muted { color: #2f4238; font-size: 14px; }
    .exports { display: flex; gap: 10px; flex-wrap: wrap; }
    .btn { background: #315d4d; color: #fff; border: 0; border-radius: 8px; padding: 10px 18px; font-size: 14px; cursor: pointer; }
    .btn:disabled { opacity: .45; cursor: not-allowed; }
    .ghost { background: #fff; border: 1px solid #d5ddd6; border-radius: 8px; padding: 10px 16px; font-size: 14px; cursor: pointer; align-self: flex-end; }
    .msg { padding: 12px 14px; border-radius: 10px; margin: 14px 0; font-size: 14px; }
    .msg.err { background: #fbe3e0; color: #8a2b20; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 18px 0; }
    .stat { background: #fff; border: 1px solid #e3e8e3; border-radius: 14px; padding: 14px 16px; }
    .stat span { display: block; font-size: 13px; color: #2f4238; }
    .stat strong { font: 700 22px 'Manrope', sans-serif; }
    .stat.good strong { color: #1f6b43; }
    .stat.warn strong { color: #8a6414; }
    .bar { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; margin-bottom: 14px; }
    .bar label { display: block; font-size: 12px; color: #2f4238; margin-bottom: 4px; }
    .bar input, .bar select { padding: 9px 10px; border: 1px solid #d5ddd6; border-radius: 8px; font-size: 14px; background: #fff; }
    .sec { font: 700 18px 'Manrope', sans-serif; margin: 22px 0 10px; }
    .small { max-width: 720px; }
    tr.grand td { font-weight: 700; background: #f6f6f0; }
    .grow { flex: 1; min-width: 200px; }
    .grow input { width: 100%; box-sizing: border-box; }
    .table-wrap { background: #fff; border: 1px solid #e3e8e3; border-radius: 16px; overflow: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { padding: 12px 14px; text-align: left; border-bottom: 1px solid #eef1ee; vertical-align: top; }
    th { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: #2f4238; white-space: nowrap; }
    td.foods { max-width: 320px; }
    .num { text-align: right; white-space: nowrap; }
    .pill { padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 600; }
    .pill.paid { background: #dcefe2; color: #1f6b43; }
    .pill.partial { background: #fdf0d2; color: #8a6414; }
    .pill.unpaid { background: #fbe3e0; color: #8a2b20; }
    @media (max-width: 900px) { .stats { grid-template-columns: repeat(2, 1fr); } }
  `],
})
export class RestaurantReportsComponent implements OnInit {
  private api = inject(ApiService);

  rows = signal<Card[]>([]);
  loading = signal(true);
  exporting = signal(false);
  message = signal('');

  from = signal('');
  to = signal('');
  status = signal('all');
  search = signal('');

  filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const from = this.from() ? new Date(this.from() + 'T00:00:00').getTime() : null;
    const to = this.to() ? new Date(this.to() + 'T23:59:59').getTime() : null;
    return this.rows().filter((r) => {
      const t = new Date(r.docDate).getTime();
      return (
        (from === null || t >= from) &&
        (to === null || t <= to) &&
        (this.status() === 'all' || r.paymentStatus === this.status()) &&
        (!q || r.cardId.toLowerCase().includes(q) || r.customerName.toLowerCase().includes(q))
      );
    });
  });
  totalSales = computed(() => this.filtered().reduce((s, r) => s + r.total, 0));
  totalReceived = computed(() => this.filtered().reduce((s, r) => s + r.paid, 0));
  summary = computed<StatusSummary[]>(() =>
    (['paid', 'partial', 'unpaid'] as PayStatus[]).map((st) => {
      const list = this.filtered().filter((r) => r.paymentStatus === st);
      return {
        status: this.label(st),
        count: list.length,
        total: list.reduce((a, r) => a + r.total, 0),
        paid: list.reduce((a, r) => a + r.paid, 0),
        balance: list.reduce((a, r) => a + r.balance, 0),
      };
    })
  );
  totalBalance = computed(() => this.filtered().reduce((s, r) => s + r.balance, 0));

  ngOnInit() {
   this.api.get<Card[]>('restaurant/orders').subscribe({
      next: (rows) => { this.rows.set(rows); this.loading.set(false); },
      error: () => { this.loading.set(false); this.message.set('Could not load the report.'); },
    });
  }

  label(s: PayStatus) { return s === 'paid' ? 'Paid' : s === 'partial' ? 'Partial' : 'Unpaid'; }
  foodsText(r: Card) { return r.items.map((i) => `${i.foodName} x${i.qty}`).join(', '); }
  clear() { this.from.set(''); this.to.set(''); this.status.set('all'); this.search.set(''); }

  async export(kind: 'pdf' | 'excel' | 'word') {
    const data = this.filtered();
    if (!data.length) return;
    this.exporting.set(true);
    this.message.set('');
    try {
      const rows: RestaurantReportRow[] = data.map((r) => ({
        cardId: r.cardId,
        customer: r.customerName,
        foods: this.foodsText(r),
        total: r.total,
        paid: r.paid,
        balance: r.balance,
        status: this.label(r.paymentStatus),
        date: new Date(r.docDate).toLocaleString(),
      }));
      const meta: RestaurantReportMeta = {
        title: 'Restaurant report - Luma House',
        period: this.from() || this.to() ? `${this.from() || 'start'} to ${this.to() || 'today'}` : 'All dates',
        totalSales: this.totalSales(),
        totalReceived: this.totalReceived(),
        totalBalance: this.totalBalance(),
        summary: this.summary(),
      };
      const stamp = new Date().toISOString().slice(0, 10);
      if (kind === 'pdf') downloadBlob(await buildPdf(rows, meta), `restaurant-report-${stamp}.pdf`);
      if (kind === 'excel') downloadBlob(await buildExcel(rows, meta), `restaurant-report-${stamp}.xlsx`);
      if (kind === 'word') downloadBlob(await buildWord(rows, meta), `restaurant-report-${stamp}.docx`);
    } catch {
      this.message.set('Export failed. Please try again.');
    } finally {
      this.exporting.set(false);
    }
  }
}