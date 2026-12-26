import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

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
  payments: { amount: number; method: string; paidAt: string; recordedBy?: string }[];
}

@Component({
  selector: 'luma-restaurant-payments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page">
      <header class="head">
        <div>
          <p class="eyebrow">Restaurant</p>
          <h1>Payment</h1>
          <p class="sub">Select a card, then click Payment to record the money received.</p>
        </div>
        <div class="head-actions">
          <button class="ghost" [disabled]="!selected() || !selected()!.payments.length" (click)="openReceipt()">Receipt</button>
          <button class="btn" [disabled]="!selected() || selected()!.balance <= 0" (click)="openPay()">Payment</button>
        </div>
      </header>

      @if (message()) {
        <div class="msg" [class.err]="isError()">{{ message() }}</div>
      }

      <div class="stats">
        <div class="stat"><span>Cards</span><strong>{{ cards().length }}</strong></div>
        <div class="stat"><span>Unpaid</span><strong>{{ count('unpaid') }}</strong></div>
        <div class="stat"><span>Partial</span><strong>{{ count('partial') }}</strong></div>
        <div class="stat"><span>Paid</span><strong>{{ count('paid') }}</strong></div>
        <div class="stat"><span>Balance due</span><strong>{{ balanceDue() | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></div>
      </div>

      <div class="bar">
        <input class="search" type="text" placeholder="Search card ID or customer..." [(ngModel)]="search" />
        <select [(ngModel)]="statusFilter">
          <option value="all">All statuses</option>
          <option value="unpaid">Unpaid</option>
          <option value="partial">Partial</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Card ID</th>
              <th>Customer</th>
              <th>Food</th>
              <th class="num">Price</th>
              <th class="num">Qty</th>
              <th class="num">Amount</th>
              <th class="num">Total</th>
              <th class="num">Paid</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            @for (c of visible(); track c._id) {
              <tr [class.sel]="selected()?._id === c._id" (click)="select(c)">
                <td><input type="radio" name="card" [checked]="selected()?._id === c._id" (change)="select(c)" /></td>
                <td><strong>{{ c.cardId }}</strong></td>
                <td>{{ c.customerName }}</td>
                <td>@for (i of c.items; track $index) { <div>{{ i.foodName }}</div> }</td>
                <td class="num">@for (i of c.items; track $index) { <div>{{ i.price | currency: 'USD' : 'symbol' : '1.0-2' }}</div> }</td>
                <td class="num">@for (i of c.items; track $index) { <div>{{ i.qty }}</div> }</td>
                <td class="num">@for (i of c.items; track $index) { <div>{{ i.amount | currency: 'USD' : 'symbol' : '1.0-2' }}</div> }</td>
                <td class="num"><strong>{{ c.total | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></td>
                <td class="num">{{ c.paid | currency: 'USD' : 'symbol' : '1.0-2' }}</td>
                <td><span class="pill" [ngClass]="c.paymentStatus">{{ label(c.paymentStatus) }}</span></td>
                <td>{{ c.docDate | date: 'dd MMM yyyy, HH:mm' }}</td>
              </tr>
            } @empty {
              <tr><td colspan="11" class="muted">{{ loading() ? 'Loading...' : 'No cards found.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>

      @if (paying()) {
        <div class="backdrop" (click)="closePay()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h2>Payment for {{ selected()!.cardId }}</h2>
            <p class="muted">{{ selected()!.customerName }}</p>
            <div class="sum">
              <div><span>Total</span><strong>{{ selected()!.total | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></div>
              <div><span>Paid</span><strong>{{ selected()!.paid | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></div>
              <div><span>Balance</span><strong>{{ selected()!.balance | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></div>
            </div>
            <label>Amount received</label>
            <input class="field" type="number" min="0" step="0.01" [(ngModel)]="amount" />
            <label>Method</label>
            <select class="field" [(ngModel)]="method">
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank">Bank transfer</option>
            </select>
            @if (modalError()) { <p class="errtxt">{{ modalError() }}</p> }
            <div class="actions">
              <button class="ghost" (click)="closePay()">Cancel</button>
              <button class="btn" [disabled]="saving()" (click)="confirmPay()">{{ saving() ? 'Saving...' : 'Confirm payment' }}</button>
            </div>
          </div>
        </div>
      }

      @if (receipt(); as r) {
        <div class="backdrop" (click)="closeReceipt()">
          <div class="modal paper" (click)="$event.stopPropagation()">
            <div class="rc-head">
              <h2>Luma House</h2>
              <p class="muted">Restaurant receipt</p>
            </div>
            <div class="rc-row"><span>Card</span><strong>{{ r.cardId }}</strong></div>
            <div class="rc-row"><span>Customer</span><span>{{ r.customerName }}</span></div>
            <div class="rc-row"><span>Date</span><span>{{ r.docDate | date: 'dd MMM yyyy, HH:mm' }}</span></div>
            <hr />
            @for (i of r.items; track $index) {
              <div class="rc-row">
                <span>{{ i.foodName }} <small>{{ i.qty }} x {{ i.price | currency: 'USD' : 'symbol' : '1.0-2' }}</small></span>
                <span>{{ i.amount | currency: 'USD' : 'symbol' : '1.0-2' }}</span>
              </div>
            }
            <hr />
            <div class="rc-row big"><span>Total</span><strong>{{ r.total | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></div>
            @for (p of r.payments; track $index) {
              <div class="rc-row small">
                <span>Paid {{ p.paidAt | date: 'dd MMM, HH:mm' }} ({{ p.method }})</span>
                <span>{{ p.amount | currency: 'USD' : 'symbol' : '1.0-2' }}</span>
              </div>
            }
            <div class="rc-row"><span>Total paid</span><strong>{{ r.paid | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></div>
            <div class="rc-row"><span>Balance</span><strong>{{ r.balance | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></div>
            <div class="rc-row"><span>Status</span><span class="pill" [ngClass]="r.paymentStatus">{{ label(r.paymentStatus) }}</span></div>
            <p class="thanks">Thank you for dining with us!</p>
            <div class="actions">
              <button class="ghost" (click)="closeReceipt()">Close</button>
              <button class="btn" (click)="printReceipt(r)">Print</button>
            </div>
          </div>
        </div>
      }
    </section>
  `,
  styles: [`
    .page { padding: 28px; font-family: 'DM Sans', sans-serif; color: #203a31; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
    .eyebrow { margin: 0; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: #2f4238; }
    h1 { margin: 4px 0; font: 700 30px 'Manrope', sans-serif; }
    h2 { font: 700 20px 'Manrope', sans-serif; margin: 0; }
    .sub, .muted { color: #2f4238; font-size: 14px; }
    .msg { padding: 12px 14px; border-radius: 10px; background: #e4f0e8; margin: 14px 0; font-size: 14px; }
    .msg.err { background: #fbe3e0; color: #8a2b20; }
    .stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; margin: 18px 0; }
    .stat { background: #fff; border: 1px solid #e3e8e3; border-radius: 14px; padding: 14px 16px; }
    .stat span { display: block; font-size: 13px; color: #2f4238; }
    .stat strong { font: 700 22px 'Manrope', sans-serif; }
    .bar { display: flex; gap: 12px; margin-bottom: 14px; }
    .search, select { padding: 10px 12px; border: 1px solid #d5ddd6; border-radius: 8px; font-size: 14px; background: #fff; }
    .search { flex: 1; max-width: 360px; }
    .btn { background: #315d4d; color: #fff; border: 0; border-radius: 8px; padding: 11px 22px; font-size: 15px; cursor: pointer; }
    .btn:disabled { opacity: .45; cursor: not-allowed; }
    .ghost { background: #fff; border: 1px solid #d5ddd6; border-radius: 8px; padding: 11px 18px; font-size: 14px; cursor: pointer; }
    .table-wrap { background: #fff; border: 1px solid #e3e8e3; border-radius: 16px; overflow: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { padding: 12px 14px; text-align: left; border-bottom: 1px solid #eef1ee; vertical-align: top; white-space: nowrap; }
    th { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: #2f4238; }
    tbody tr { cursor: pointer; }
    tbody tr:hover { background: #f8faf8; }
    tr.sel { background: #e9f1ec !important; }
    .num { text-align: right; }
    .pill { padding: 4px 12px; border-radius: 999px; font-size: 13px; font-weight: 600; }
    .pill.paid { background: #dcefe2; color: #1f6b43; }
    .pill.partial { background: #fdf0d2; color: #8a6414; }
    .pill.unpaid { background: #fbe3e0; color: #8a2b20; }
    .backdrop { position: fixed; inset: 0; background: rgba(20, 35, 29, .5); display: flex; align-items: center; justify-content: center; z-index: 50; }
    .modal { background: #fff; border-radius: 18px; padding: 26px; width: 400px; max-width: 92vw; }
    .sum { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 16px 0; }
    .sum div { background: #f6f6f0; border-radius: 10px; padding: 10px; }
    .sum span { display: block; font-size: 12px; color: #2f4238; }
    label { display: block; font-size: 13px; color: #2f4238; margin: 12px 0 4px; }
    .field { width: 100%; box-sizing: border-box; padding: 10px; border: 1px solid #d5ddd6; border-radius: 8px; font-size: 15px; }
    .errtxt { color: #8a2b20; font-size: 13px; }
    .actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
    .head-actions { display: flex; gap: 10px; }
    .paper { width: 380px; max-height: 90vh; overflow: auto; }
    .rc-head { text-align: center; margin-bottom: 12px; }
    .rc-row { display: flex; justify-content: space-between; gap: 10px; padding: 4px 0; font-size: 14px; }
    .rc-row small { color: #2f4238; margin-left: 6px; }
    .rc-row.big { font-size: 17px; padding-top: 8px; }
    .rc-row.small { font-size: 13px; color: #55695f; }
    hr { border: 0; border-top: 1px dashed #c9d3cc; margin: 10px 0; }
    .thanks { text-align: center; color: #2f4238; font-size: 13px; margin: 14px 0 0; }
    @media (max-width: 900px) { .stats { grid-template-columns: repeat(2, 1fr); } }
  `],
})
export class RestaurantPaymentsComponent implements OnInit {
  private api = inject(ApiService);

  cards = signal<Card[]>([]);
  selected = signal<Card | null>(null);
  loading = signal(true);
  saving = signal(false);
  paying = signal(false);
  message = signal('');
  isError = signal(false);
  modalError = signal('');
  receipt = signal<Card | null>(null);

  search = '';
  statusFilter = 'all';
  amount = 0;
  method = 'cash';

  visible() {
    const q = this.search.trim().toLowerCase();
    return this.cards().filter(
      (c) =>
        (this.statusFilter === 'all' || c.paymentStatus === this.statusFilter) &&
        (!q || c.cardId.toLowerCase().includes(q) || c.customerName.toLowerCase().includes(q))
    );
  }
  balanceDue = computed(() => this.cards().reduce((s, c) => s + c.balance, 0));

  ngOnInit() { this.load(); }

  load(keepId?: string) {
    this.api.get<Card[]>('restaurant/orders').subscribe({
      next: (rows) => {
        this.cards.set(rows);
        this.loading.set(false);
        this.selected.set(keepId ? rows.find((r) => r._id === keepId) ?? null : null);
      },
      error: () => { this.loading.set(false); this.show('Could not load cards.', true); },
    });
  }

  count(s: PayStatus) { return this.cards().filter((c) => c.paymentStatus === s).length; }
  label(s: PayStatus) { return s === 'paid' ? 'Paid' : s === 'partial' ? 'Partial' : 'Unpaid'; }
  select(c: Card) { this.selected.set(c); this.message.set(''); }

  openPay() {
    const c = this.selected();
    if (!c || c.balance <= 0) return;
    this.amount = c.balance;
    this.method = 'cash';
    this.modalError.set('');
    this.paying.set(true);
  }
  closePay() { this.paying.set(false); }

  confirmPay() {
    const c = this.selected();
    if (!c) return;
    const amount = Number(this.amount);
    if (!amount || amount <= 0) { this.modalError.set('Enter an amount greater than 0.'); return; }
    if (amount > c.balance) { this.modalError.set('Amount is more than the balance.'); return; }
    this.saving.set(true);
    this.api.post<Card>(`restaurant/orders/${c._id}/payments`, { amount, method: this.method }).subscribe({
      next: (updated) => {
        this.saving.set(false);
        this.paying.set(false);
        this.show(`Payment saved for ${updated.cardId}. Status: ${this.label(updated.paymentStatus)}.`, false);
        this.load(updated._id);
        this.receipt.set(updated);
      },
      error: (e) => {
        this.saving.set(false);
        this.modalError.set(e?.error?.message || 'Could not save the payment.');
      },
    });
  }

  openReceipt() { const c = this.selected(); if (c) this.receipt.set(c); }
  closeReceipt() { this.receipt.set(null); }

  printReceipt(r: Card) {
    const esc = (v: unknown) =>
      String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));
    const money = (n: number) => '$' + Number(n).toFixed(2);
    const rows = r.items.map((i) => `<tr><td>${esc(i.foodName)} (${i.qty} x ${money(i.price)})</td><td class="r">${money(i.amount)}</td></tr>`).join('');
    const pays = r.payments.map((p) => `<tr><td>Paid ${esc(new Date(p.paidAt).toLocaleString())} (${esc(p.method)})</td><td class="r">${money(p.amount)}</td></tr>`).join('');
    const html = `<!doctype html><html><head><title>Receipt ${esc(r.cardId)}</title>
      <style>body{font-family:Arial,sans-serif;width:320px;margin:20px auto;font-size:13px}h2,p.c{text-align:center;margin:4px 0}
      table{width:100%;border-collapse:collapse}td{padding:3px 0}.r{text-align:right}hr{border:0;border-top:1px dashed #999}</style></head><body>
      <h2>Luma House</h2><p class="c">Restaurant receipt</p><hr>
      <table><tr><td>Card</td><td class="r">${esc(r.cardId)}</td></tr><tr><td>Customer</td><td class="r">${esc(r.customerName)}</td></tr>
      <tr><td>Date</td><td class="r">${esc(new Date(r.docDate).toLocaleString())}</td></tr></table><hr>
      <table>${rows}</table><hr>
      <table><tr><td><b>Total</b></td><td class="r"><b>${money(r.total)}</b></td></tr>${pays}
      <tr><td>Total paid</td><td class="r">${money(r.paid)}</td></tr><tr><td>Balance</td><td class="r">${money(r.balance)}</td></tr>
      <tr><td>Status</td><td class="r">${esc(this.label(r.paymentStatus))}</td></tr></table><hr>
      <p class="c">Thank you for dining with us!</p></body></html>`;
    const w = window.open('', '_blank', 'width=420,height=640');
    if (!w) { this.show('Allow pop-ups to print the receipt.', true); return; }
    w.document.write(html);
    w.document.close();
    w.focus();
    w.print();
  }

  private show(text: string, error: boolean) { this.message.set(text); this.isError.set(error); }
}