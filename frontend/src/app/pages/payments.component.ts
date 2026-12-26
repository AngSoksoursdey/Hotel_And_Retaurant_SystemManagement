import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { IconComponent } from '../shared/icon.component';

interface PaymentRow {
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

@Component({
  selector: 'luma-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  template: `
    <div class="page-wrap">
      <div class="page-heading">
        <div>
          <div class="eyebrow">FINANCE</div>
          <h1>Payments</h1>
          <p>See every booking with its dates and status, confirm it, and record payments.</p>
        </div>
      </div>

      <div class="summary-row">
        <div class="summary-card"><span class="summary-icon"><luma-icon name="receipt" size="18"/></span><span><b>{{ totalBilled | currency:'USD':'symbol':'1.2-2' }}</b><small>Total billed</small></span></div>
        <div class="summary-card"><span class="summary-icon"><luma-icon name="check" size="18"/></span><span><b>{{ totalPaid | currency:'USD':'symbol':'1.2-2' }}</b><small>Collected</small></span></div>
        <div class="summary-card"><span class="summary-icon warm"><luma-icon name="clock" size="18"/></span><span><b>{{ totalBalance | currency:'USD':'symbol':'1.2-2' }}</b><small>Outstanding</small></span></div>
      </div>

      <section class="panel">
        <div class="toolbar">
          <div class="search"><luma-icon name="search" size="16"/><input type="search" [(ngModel)]="searchTerm" placeholder="Search guest, email or room..." aria-label="Search bookings"></div>
          <select [(ngModel)]="payFilter" aria-label="Filter by payment status">
            <option value="all">All payments</option>
            <option value="unpaid">Unpaid</option>
            <option value="partial">Partial</option>
            <option value="paid">Paid</option>
          </select>
        </div>

        <p class="load-error" *ngIf="error">{{ error }}</p>

        <div class="table-scroll">
          <table>
            <thead>
              <tr><th>GUEST</th><th>ROOM</th><th>STAY</th><th>BOOKING</th><th class="num">TOTAL</th><th class="num">PAID</th><th class="num">BALANCE</th><th>PAYMENT</th><th class="right">ACTION</th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let r of filteredRows">
                <td><b class="strong">{{ r.guestName }}</b><small class="sub">{{ r.email }}</small></td>
                <td>{{ r.room ? r.room.name + ' · ' + r.room.number : '—' }}</td>
                <td>{{ r.checkIn | date:'d MMM y' }} – {{ r.checkOut | date:'d MMM y' }}<small class="sub">{{ r.nights }} night{{ r.nights === 1 ? '' : 's' }}</small></td>
                <td>
                  <span class="status-pill" [ngClass]="r.status">{{ r.status | titlecase }}</span>
                  <small class="sub" *ngIf="r.status === 'confirmed'">{{ r.checkInTime }} → {{ r.checkOutTime }}</small>
                </td>
                <td class="num">{{ r.total | currency:'USD':'symbol':'1.2-2' }}</td>
                <td class="num">{{ r.paid | currency:'USD':'symbol':'1.2-2' }}</td>
                <td class="num strong-num">{{ r.balance | currency:'USD':'symbol':'1.2-2' }}</td>
                <td><span class="status-pill" [ngClass]="r.paymentStatus">{{ r.paymentStatus | titlecase }}</span></td>
                <td class="right">
                  <button class="mini ok" type="button" *ngIf="r.status === 'pending'" (click)="openConfirm(r)">Confirm</button>
                  <button class="mini pay" type="button" *ngIf="r.balance > 0" (click)="openPay(r)">Pay</button>
                </td>
              </tr>
              <tr *ngIf="filteredRows.length === 0"><td colspan="9" class="empty">No bookings to show.</td></tr>
            </tbody>
          </table>
        </div>
        <div class="table-footer">Showing {{ filteredRows.length }} of {{ rows.length }} bookings</div>
      </section>

      <div class="modal-backdrop" *ngIf="confirmTarget" (click)="confirmTarget = null">
        <section class="modal" (click)="$event.stopPropagation()">
          <div class="eyebrow">CONFIRM BOOKING</div>
          <h2>{{ confirmTarget.guestName }}</h2>
          <p class="modal-description">{{ confirmTarget.room?.name }} · {{ confirmTarget.room?.number }}, {{ confirmTarget.checkIn | date:'d MMM' }} – {{ confirmTarget.checkOut | date:'d MMM y' }}. Set the arrival and departure times.</p>
          <form (ngSubmit)="submitConfirm()">
            <label>CHECK-IN TIME</label><input name="ci" type="time" [(ngModel)]="confirmIn" required>
            <label>CHECK-OUT TIME</label><input name="co" type="time" [(ngModel)]="confirmOut" required>
            <p class="form-error" *ngIf="formError">{{ formError }}</p>
            <div class="modal-actions">
              <button class="button button-light" type="button" (click)="confirmTarget = null">Cancel</button>
              <button class="button button-primary" type="submit">Confirm booking</button>
            </div>
          </form>
        </section>
      </div>

      <div class="modal-backdrop" *ngIf="payTarget" (click)="payTarget = null">
        <section class="modal" (click)="$event.stopPropagation()">
          <div class="eyebrow">RECORD PAYMENT</div>
          <h2>{{ payTarget.guestName }}</h2>
          <p class="modal-description">Total {{ payTarget.total | currency:'USD':'symbol':'1.2-2' }} · paid {{ payTarget.paid | currency:'USD':'symbol':'1.2-2' }} · balance <b>{{ payTarget.balance | currency:'USD':'symbol':'1.2-2' }}</b></p>
          <form (ngSubmit)="submitPay()">
            <label>AMOUNT (USD)</label><input name="amt" type="number" step="0.01" min="0.01" [max]="payTarget.balance" [(ngModel)]="payAmount" required>
            <label>PAYMENT METHOD</label>
            <select name="method" [(ngModel)]="payMethod">
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank">Bank transfer</option>
            </select>
            <p class="form-error" *ngIf="formError">{{ formError }}</p>
            <div class="modal-actions">
              <button class="button button-light" type="button" (click)="payTarget = null">Cancel</button>
              <button class="button button-light" type="button" (click)="payAmount = payTarget.balance">Pay full balance</button>
              <button class="button button-primary" type="submit" [disabled]="!(payAmount > 0)">Save payment</button>
            </div>
          </form>
        </section>
      </div>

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
    .button{border:0;border-radius:4px;padding:13px 18px;display:inline-flex;align-items:center;justify-content:center;gap:8px;font:700 12px 'DM Sans';cursor:pointer;white-space:nowrap}
    .button-light{background:#fff;color:#617468;border:1px solid #e9ede5}
    .button-primary{background:#315d4d;color:#fff;box-shadow:0 4px 9px rgba(49,93,77,.12)}
    .button:disabled{opacity:.45;cursor:not-allowed}
    .summary-row{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:14px}
    .summary-card,.panel{background:#fff;border:1px solid #edf0e9;box-shadow:0 3px 13px rgba(30,53,39,.025);border-radius:6px}
    .summary-card{display:flex;align-items:center;gap:14px;padding:16px 18px;min-height:74px}
    .summary-icon{width:36px;height:36px;border-radius:10px;background:#eaf1e9;color:#69876b;display:grid;place-items:center;flex:none}
    .summary-icon.warm{background:#f4efe5;color:#aa9169}
    .summary-card b,.summary-card small{display:block}
    .summary-card b{font:700 22px Manrope;color:#3d5344}
    .summary-card small{font-size:12px;color:#98a397;margin-top:3px}
    .panel{overflow:hidden}
    .toolbar{padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #edf0e9}
    .search{height:42px;width:min(320px,100%);display:flex;align-items:center;gap:8px;border:1px solid #e9ede6;border-radius:4px;padding:0 12px;color:#a2ada2}
    .search input{border:0;outline:0;min-width:0;width:100%;font:13px 'DM Sans';color:#415548;background:transparent}
    .toolbar select{border:1px solid #e9ede7;background:#fff;color:#7a887c;padding:11px 12px;border-radius:4px;font:12px 'DM Sans';outline:none}
    .load-error{color:#b17b68;font-size:13px;margin:14px 18px 0}
    .table-scroll{overflow-x:auto}
    table{border-collapse:collapse;width:100%;min-width:1040px}
    th{text-align:left;background:#fafbf8;color:#9aa59a;font-size:10px;letter-spacing:.13em;font-weight:800;padding:14px 12px;border-top:1px solid #f0f2ed;border-bottom:1px solid #f0f2ed}
    td{padding:16px 12px;color:#718075;font-size:13px;border-bottom:1px solid #f1f3ee;white-space:nowrap;vertical-align:middle}
    th:first-child,td:first-child{padding-left:18px}
    th.right,td.right{text-align:right;padding-right:18px}
    th.num,td.num{text-align:right}
    .strong-num{font-weight:700;color:#435c4b}
    .strong{display:block;color:#43574a;font-size:14px}
    .sub{display:block;font-size:11px;color:#a0aaa0;margin-top:4px}
    .empty{text-align:center;padding:32px;color:#9aa59a}
    .table-footer{padding:14px 18px;color:#99a49a;font-size:12px}
    .status-pill{display:inline-flex;align-items:center;gap:5px;border-radius:20px;padding:6px 11px;font-size:11px;font-weight:700;background:#eef3ec;color:#66826a}
    .status-pill:before{content:'';width:4px;height:4px;border-radius:50%;background:currentColor}
    .status-pill.confirmed,.status-pill.paid{background:#edf4ec;color:#618369}
    .status-pill.pending,.status-pill.partial{background:#f7f0e5;color:#a98958}
    .status-pill.unpaid{background:#f7ece8;color:#b17b68}
    .mini{border-radius:4px;padding:8px 12px;font:700 12px 'DM Sans';cursor:pointer;margin-left:6px;border:1px solid transparent}
    .mini.ok{background:#fff;color:#315d4d;border-color:#cfdcd2}
    .mini.pay{background:#315d4d;color:#fff}
    .toast{position:fixed;right:25px;bottom:25px;z-index:50;background:#203c30;color:#fff;border-radius:5px;padding:13px 16px;box-shadow:0 12px 28px rgba(24,47,35,.2);display:flex;align-items:center;gap:9px;font-size:13px}
    .toast button{border:0;background:transparent;color:#d9e2d8;font-size:17px;margin-left:9px;cursor:pointer}
    .modal-backdrop{position:fixed;inset:0;background:rgba(15,32,24,.42);z-index:60;display:grid;place-items:center;padding:20px}
    .modal{width:min(100%,450px);background:#fffdf8;padding:25px;border-radius:7px;box-shadow:0 25px 70px rgba(10,25,18,.24);max-height:90vh;overflow:auto}
    .modal h2{font:700 23px Manrope;letter-spacing:-.05em;margin:7px 0 0;color:#34493b}
    .modal-description{font-size:13px;color:#89948b;line-height:1.65;margin:13px 0 6px}
    .modal form label{display:block;font-size:10px;color:#7c8b7d;font-weight:800;letter-spacing:.14em;margin:14px 0 7px}
    .modal input,.modal select{width:100%;border:1px solid #e6ebe3;background:#fff;border-radius:4px;padding:12px;font:13px 'DM Sans';color:#405548;outline:none;box-sizing:border-box}
    .modal input:focus,.modal select:focus{border-color:#8ca58d}
    .form-error{color:#b17b68;font-size:13px;margin:12px 0 0}
    .modal-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:22px;flex-wrap:wrap}
    @media(max-width:680px){.summary-row{grid-template-columns:1fr}.toolbar{flex-direction:column;align-items:stretch}.search{width:100%}}
  `]
})
export class PaymentsComponent implements OnInit {
  private api = inject(ApiService);

  rows: PaymentRow[] = [];
  searchTerm = '';
  payFilter: 'all' | 'unpaid' | 'partial' | 'paid' = 'all';
  error = '';
  toast = '';
  formError = '';

  confirmTarget: PaymentRow | null = null;
  confirmIn = '14:00';
  confirmOut = '12:00';

  payTarget: PaymentRow | null = null;
  payAmount = 0;
  payMethod: 'cash' | 'card' | 'bank' = 'cash';

  ngOnInit(): void { this.load(); }

  get totalBilled(): number { return this.rows.reduce((s, r) => s + r.total, 0); }
  get totalPaid(): number { return this.rows.reduce((s, r) => s + r.paid, 0); }
  get totalBalance(): number { return this.rows.reduce((s, r) => s + r.balance, 0); }

  get filteredRows(): PaymentRow[] {
    const term = this.searchTerm.toLowerCase().trim();
    return this.rows.filter(r => {
      const text = `${r.guestName} ${r.email} ${r.room?.number ?? ''} ${r.room?.name ?? ''}`.toLowerCase();
      return (!term || text.includes(term)) && (this.payFilter === 'all' || r.paymentStatus === this.payFilter);
    });
  }

  private load(): void {
    this.error = '';
    this.api.get<PaymentRow[]>('payments').subscribe({
      next: list => this.rows = list,
      error: () => this.error = 'Could not load payments. Please sign in again.'
    });
  }

  private showToast(message: string): void {
    this.toast = message;
    setTimeout(() => this.toast = '', 3500);
  }

  openConfirm(row: PaymentRow): void {
    this.confirmTarget = row;
    this.confirmIn = '14:00';
    this.confirmOut = '12:00';
    this.formError = '';
  }

  submitConfirm(): void {
    if (!this.confirmTarget) return;
    this.formError = '';
    const target = this.confirmTarget;
    this.api.patch<unknown>(`bookings/${target._id}/confirm`, { checkInTime: this.confirmIn, checkOutTime: this.confirmOut }).subscribe({
      next: () => {
        this.confirmTarget = null;
        this.load();
        this.showToast(`Booking for ${target.guestName} confirmed.`);
      },
      error: err => this.formError = err?.error?.message || 'Could not confirm the booking.'
    });
  }

  openPay(row: PaymentRow): void {
    this.payTarget = row;
    this.payAmount = row.balance;
    this.payMethod = 'cash';
    this.formError = '';
  }

  submitPay(): void {
    if (!this.payTarget) return;
    this.formError = '';
    const target = this.payTarget;
    this.api.post<PaymentRow>(`payments/${target._id}`, { amount: Number(this.payAmount), method: this.payMethod }).subscribe({
      next: updated => {
        this.rows = this.rows.map(r => r._id === updated._id ? updated : r);
        this.payTarget = null;
        this.showToast(`Payment saved for ${target.guestName}.`);
      },
      error: err => this.formError = err?.error?.message || 'Could not save the payment.'
    });
  }
}