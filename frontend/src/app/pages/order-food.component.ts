import { CommonModule } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';

interface Food {
  _id: string;
  name: string;
  category: string;
  price: number;
  emoji: string;
  color: string;
  image: string;
}

interface CartLine {
  food: Food;
  qty: number;
}

@Component({
  selector: 'luma-order-food',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="page">
      <header class="head">
        <div>
          <p class="eyebrow">Restaurant</p>
          <h1>Order Food</h1>
          <p class="sub">Pick foods, set the quantity, then save the card for the customer.</p>
        </div>
      </header>

      @if (message()) {
        <div class="msg" [class.err]="isError()">{{ message() }}</div>
      }

      <div class="layout">
        <div>
          <div class="tabs">
            @for (c of categories(); track c) {
              <button [class.on]="category() === c" (click)="category.set(c)">{{ c }}</button>
            }
          </div>

          @if (loading()) {
            <p class="muted">Loading foods...</p>
          } @else if (!foods().length) {
            <p class="muted">No foods yet. Run <code>node script/seedFoods.js</code> in the backend.</p>
          }

          <div class="grid">
            @for (f of visibleFoods(); track f._id) {
              <article class="food">
                <div class="pic" [style.background]="f.color">
                  @if (f.image && !broken()[f._id]) {
                    <img [src]="f.image" [alt]="f.name" (error)="markBroken(f._id)" />
                  } @else {
                    <span class="emoji">{{ f.emoji }}</span>
                  }
                </div>
                <div class="info">
                  <h3>{{ f.name }}</h3>
                  <p class="cat">{{ f.category }}</p>
                  <p class="price">{{ f.price | currency: 'USD' : 'symbol' : '1.0-2' }}</p>
                  <div class="buy">
                    <input type="number" min="1" [ngModel]="qtyOf(f._id)" (ngModelChange)="setQty(f._id, $event)" />
                    <button class="btn" (click)="addToCart(f)">Order</button>
                  </div>
                </div>
              </article>
            }
          </div>
        </div>

        <aside class="card">
          <h2>Current card</h2>
          <label>Customer name</label>
          <input class="text" type="text" placeholder="e.g. John Smith" [(ngModel)]="customerName" />

          @if (!cart().length) {
            <p class="muted">No foods added yet.</p>
          } @else {
            <ul>
              @for (l of cart(); track l.food._id) {
                <li>
                  <div>
                    <strong>{{ l.food.name }}</strong>
                    <span class="muted">{{ l.qty }} x {{ l.food.price | currency: 'USD' : 'symbol' : '1.0-2' }}</span>
                  </div>
                  <div class="right">
                    <span>{{ l.qty * l.food.price | currency: 'USD' : 'symbol' : '1.0-2' }}</span>
                    <button class="x" (click)="removeLine(l.food._id)" aria-label="Remove">×</button>
                  </div>
                </li>
              }
            </ul>
            <div class="total"><span>Total</span><strong>{{ total() | currency: 'USD' : 'symbol' : '1.0-2' }}</strong></div>
          }

          <button class="btn big" [disabled]="saving() || !cart().length" (click)="saveCard()">
            {{ saving() ? 'Saving...' : 'Save card' }}
          </button>
          @if (cart().length) {
            <button class="link" (click)="clearCart()">Clear</button>
          }
        </aside>
      </div>

      <h2 class="recent-title">Recent cards</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Card ID</th><th>Customer</th><th>Foods</th><th class="num">Amount</th><th>Date</th></tr>
          </thead>
          <tbody>
            @for (o of orders(); track o._id) {
              <tr>
                <td><strong>{{ o.cardId }}</strong></td>
                <td>{{ o.customerName }}</td>
                <td>{{ summary(o) }}</td>
                <td class="num">{{ o.total | currency: 'USD' : 'symbol' : '1.0-2' }}</td>
                <td>{{ o.docDate | date: 'dd MMM yyyy, HH:mm' }}</td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="muted">No cards yet.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [`
    .page { padding: 28px; font-family: 'DM Sans', sans-serif; color: #203a31; }
    .eyebrow { margin: 0; font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: #2f4238; }
    h1 { margin: 4px 0; font: 700 30px 'Manrope', sans-serif; }
    h2 { font: 700 18px 'Manrope', sans-serif; margin: 0 0 12px; }
    .sub, .muted { color: #2f4238; font-size: 14px; }
    .msg { padding: 12px 14px; border-radius: 10px; background: #e4f0e8; color: #203a31; margin: 14px 0; font-size: 14px; }
    .msg.err { background: #fbe3e0; color: #8a2b20; }
    .layout { display: grid; grid-template-columns: 1fr 340px; gap: 24px; align-items: start; margin-top: 18px; }
    .tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
    .tabs button { border: 1px solid #d5ddd6; background: #fff; border-radius: 999px; padding: 7px 16px; font-size: 14px; cursor: pointer; }
    .tabs button.on { background: #315d4d; color: #fff; border-color: #315d4d; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 16px; }
    .food { background: #fff; border: 1px solid #e3e8e3; border-radius: 16px; overflow: hidden; }
    .pic { aspect-ratio: 4 / 3; display: flex; align-items: center; justify-content: center; }
    .pic img { width: 100%; height: 100%; object-fit: cover; }
    .emoji { font-size: 56px; }
    .info { padding: 12px 14px 14px; }
    .info h3 { margin: 0; font-size: 15px; }
    .cat { margin: 2px 0 6px; font-size: 12px; color: #2f4238; }
    .price { margin: 0 0 10px; font: 700 17px 'Manrope', sans-serif; color: #315d4d; }
    .buy { display: flex; gap: 8px; }
    .buy input { width: 56px; padding: 8px; border: 1px solid #d5ddd6; border-radius: 8px; font-size: 14px; }
    .btn { background: #315d4d; color: #fff; border: 0; border-radius: 8px; padding: 8px 14px; font-size: 14px; cursor: pointer; flex: 1; }
    .btn:disabled { opacity: .5; cursor: not-allowed; }
    .btn.big { width: 100%; margin-top: 14px; padding: 12px; font-size: 15px; }
    .card { background: #fff; border: 1px solid #e3e8e3; border-radius: 16px; padding: 18px; position: sticky; top: 16px; }
    .card label { display: block; font-size: 13px; color: #2f4238; margin-bottom: 4px; }
    .text { width: 100%; box-sizing: border-box; padding: 10px; border: 1px solid #d5ddd6; border-radius: 8px; font-size: 14px; margin-bottom: 12px; }
    ul { list-style: none; margin: 0; padding: 0; }
    li { display: flex; justify-content: space-between; gap: 8px; padding: 9px 0; border-bottom: 1px solid #eef1ee; font-size: 14px; }
    li .muted { display: block; font-size: 12px; }
    .right { display: flex; align-items: center; gap: 8px; }
    .x { border: 0; background: none; font-size: 20px; cursor: pointer; color: #8a2b20; }
    .total { display: flex; justify-content: space-between; padding-top: 12px; font-size: 16px; }
    .link { background: none; border: 0; color: #2f4238; width: 100%; margin-top: 8px; cursor: pointer; font-size: 13px; }
    .recent-title { margin-top: 32px; }
    .table-wrap { background: #fff; border: 1px solid #e3e8e3; border-radius: 16px; overflow: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { padding: 12px 14px; text-align: left; border-bottom: 1px solid #eef1ee; }
    th { font-size: 12px; text-transform: uppercase; letter-spacing: .06em; color: #2f4238; }
    .num { text-align: right; }
    code { background: #eef1ee; padding: 1px 6px; border-radius: 4px; }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } .card { position: static; } }
  `],
})
export class OrderFoodComponent implements OnInit {
  private api = inject(ApiService);

  foods = signal<Food[]>([]);
  orders = signal<any[]>([]);
  loading = signal(true);
  saving = signal(false);
  message = signal('');
  isError = signal(false);
  category = signal('All');
  broken = signal<Record<string, boolean>>({});
  cart = signal<CartLine[]>([]);
  qtys: Record<string, number> = {};
  customerName = '';

  categories = computed(() => ['All', ...Array.from(new Set(this.foods().map((f) => f.category)))]);
  visibleFoods = computed(() =>
    this.category() === 'All' ? this.foods() : this.foods().filter((f) => f.category === this.category())
  );
  total = computed(() => this.cart().reduce((s, l) => s + l.qty * l.food.price, 0));

  ngOnInit() {
    this.api.get<Food[]>('restaurant/foods').subscribe({
      next: (rows) => { this.foods.set(rows); this.loading.set(false); },
      error: () => { this.loading.set(false); this.show('Could not load foods. Is the backend running?', true); },
    });
    this.loadOrders();
  }

  private loadOrders() {
    this.api.get<any[]>('restaurant/orders').subscribe({
      next: (rows) => this.orders.set(rows),
      error: () => {},
    });
  }

  qtyOf(id: string) { return this.qtys[id] ?? 1; }
  setQty(id: string, v: number) { this.qtys[id] = v; }
  markBroken(id: string) { this.broken.update((b) => ({ ...b, [id]: true })); }

  addToCart(food: Food) {
    const qty = Math.floor(Number(this.qtyOf(food._id)));
    if (!qty || qty < 1) { this.show('Quantity must be 1 or more.', true); return; }
    this.cart.update((lines) => {
      const found = lines.find((l) => l.food._id === food._id);
      if (found) return lines.map((l) => (l.food._id === food._id ? { ...l, qty: l.qty + qty } : l));
      return [...lines, { food, qty }];
    });
    this.qtys[food._id] = 1;
    this.message.set('');
  }

  removeLine(id: string) { this.cart.update((lines) => lines.filter((l) => l.food._id !== id)); }
  clearCart() { this.cart.set([]); }

  saveCard() {
    if (!this.customerName.trim()) { this.show('Please enter the customer name.', true); return; }
    this.saving.set(true);
    const body = {
      customerName: this.customerName.trim(),
      items: this.cart().map((l) => ({ foodId: l.food._id, qty: l.qty })),
    };
    this.api.post<any>('restaurant/orders', body).subscribe({
      next: (order) => {
        this.saving.set(false);
        this.show(`Card ${order.cardId} saved for ${order.customerName}.`, false);
        this.cart.set([]);
        this.customerName = '';
        this.loadOrders();
      },
      error: (e) => {
        this.saving.set(false);
        this.show(e?.error?.message || 'Could not save the card.', true);
      },
    });
  }

  summary(o: any) {
    return (o.items || []).map((i: any) => `${i.foodName} x${i.qty}`).join(', ');
  }

  private show(text: string, error: boolean) { this.message.set(text); this.isError.set(error); }
}