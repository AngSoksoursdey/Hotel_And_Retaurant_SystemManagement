import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { IconComponent } from '../shared/icon.component';

interface Room { _id: string; number: string; name: string; floor: number; rate: number; capacity: number; }

@Component({
  selector: 'luma-booking-request',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, IconComponent],
  template: `
    <div class="page">
      <header class="nav">
        <a class="brand" routerLink="/"><span class="brand-mark"><luma-icon name="leaf" size="22"/></span><span><b>LUMA HOUSE</b><small>STAY · DINE · UNWIND</small></span></a>
        <a class="back" routerLink="/">Back to home</a>
      </header>

      <main class="main">
        <div class="kicker">PLAN YOUR STAY</div>
        <h1>Find your <em>room.</em></h1>
        <p class="intro">Choose your dates and we will show the rooms that are free. Send a request and our team will confirm it.</p>

        <form class="search" (ngSubmit)="search()">
          <div class="field"><label for="ci">CHECK IN</label><input id="ci" name="ci" type="date" [min]="today" [(ngModel)]="checkIn" required></div>
          <div class="field"><label for="co">CHECK OUT</label><input id="co" name="co" type="date" [min]="checkIn || today" [(ngModel)]="checkOut" required></div>
          <div class="field"><label for="gs">GUESTS</label>
            <select id="gs" name="gs" [(ngModel)]="guests">
              <option [ngValue]="1">1 guest</option><option [ngValue]="2">2 guests</option><option [ngValue]="3">3 guests</option>
              <option [ngValue]="4">4 guests</option><option [ngValue]="5">5 guests</option><option [ngValue]="6">6 guests</option>
            </select>
          </div>
          <button class="button" type="submit" [disabled]="!datesValid || loading">{{ loading ? 'Searching...' : 'Find rooms' }}</button>
        </form>
        <p class="msg warn" *ngIf="checkIn && checkOut && !datesValid">Check-out must be after check-in.</p>
        <p class="msg warn" *ngIf="error">{{ error }}</p>

        <div class="success" *ngIf="sentTo">
          <luma-icon name="check" size="18"/>
          <div><b>Request sent</b><p>Thank you. Our team will review your request and confirm it by email at {{ sentTo }}. Your room is not reserved until it is confirmed.</p></div>
          <button type="button" (click)="sentTo = ''">Dismiss</button>
        </div>

        <ng-container *ngIf="searched && !loading">
          <div class="results-title" *ngIf="rooms.length">{{ rooms.length }} room{{ rooms.length === 1 ? '' : 's' }} available · {{ nights }} night{{ nights === 1 ? '' : 's' }}</div>
          <div class="empty" *ngIf="!rooms.length && !error">No rooms are free for these dates. Please try different dates.</div>

          <div class="grid">
            <article class="room" *ngFor="let r of rooms">
              <div class="room-top"><b>{{ r.name }}</b><small>Room {{ r.number }} · Floor {{ r.floor }}</small></div>
              <div class="room-meta"><span><luma-icon name="bed" size="15"/> Up to {{ r.capacity }} guests</span></div>
              <div class="room-price"><b>{{ r.rate | currency:'USD':'symbol':'1.0-2' }}</b><small>per night</small></div>
              <div class="room-total">{{ r.rate * nights | currency:'USD':'symbol':'1.0-2' }} for {{ nights }} night{{ nights === 1 ? '' : 's' }}</div>
              <button class="button dark" type="button" (click)="openRequest(r)">Request this room</button>
            </article>
          </div>
        </ng-container>
      </main>

      <div class="backdrop" *ngIf="selected" (click)="selected = null">
        <section class="modal" (click)="$event.stopPropagation()">
          <div class="kicker">BOOKING REQUEST</div>
          <h2>{{ selected.name }} · {{ selected.number }}</h2>
          <p class="modal-text">{{ checkIn | date:'d MMM y' }} – {{ checkOut | date:'d MMM y' }} · {{ nights }} night{{ nights === 1 ? '' : 's' }} · {{ guests }} guest{{ guests === 1 ? '' : 's' }}</p>
          <form (ngSubmit)="send()">
            <label>FULL NAME</label><input name="gn" [(ngModel)]="guestName" required placeholder="Your name">
            <label>EMAIL</label><input name="ge" type="email" [(ngModel)]="email" required placeholder="you@example.com">
            <p class="msg warn" *ngIf="formError">{{ formError }}</p>
            <div class="actions">
              <button class="button light" type="button" (click)="selected = null">Cancel</button>
              <button class="button" type="submit" [disabled]="sending || !guestName.trim() || !email.trim()">{{ sending ? 'Sending...' : 'Send request' }}</button>
            </div>
          </form>
        </section>
      </div>
    </div>
  `,
  styles: [`
    :host{display:block;min-height:100vh;background:#f6f6f0;color:#23372e}
    .nav{height:76px;background:#fffdf8;border-bottom:1px solid #eceee7;display:flex;align-items:center;justify-content:space-between;padding:0 max(32px,calc((100% - 1120px)/2))}
    .brand{display:flex;gap:10px;align-items:center;color:inherit;text-decoration:none}
    .brand-mark{width:38px;height:38px;border-radius:14px;background:#e3e9dd;color:#365b4c;display:grid;place-items:center}
    .brand b{display:block;font:800 13px Manrope;letter-spacing:.15em}
    .brand small{display:block;font-size:9px;letter-spacing:.19em;color:#909a8e;margin-top:3px}
    .back{font-size:13px;color:#67756a;text-decoration:none}
    .main{max-width:1120px;width:calc(100% - 48px);margin:0 auto;padding:56px 0 90px}
    .kicker{font-size:11px;letter-spacing:.2em;color:#9b8b6b;font-weight:800}
    h1{font:500 clamp(34px,4vw,48px) Manrope;letter-spacing:-.06em;margin:13px 0 8px}
    h1 em{font:italic 400 1em Georgia;color:#a58e6a}
    .intro{color:#8a9389;font-size:15px;margin:0 0 30px;max-width:560px;line-height:1.6}
    .search{display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:18px;align-items:end;background:#fffdf8;padding:22px;box-shadow:0 12px 36px rgba(38,54,43,.05);border-radius:6px}
    .field label,.modal label{display:block;font-size:10px;letter-spacing:.17em;color:#7c8b7d;font-weight:800;margin-bottom:8px}
    .field input,.field select,.modal input{width:100%;box-sizing:border-box;border:1px solid #e4e7df;border-radius:4px;padding:13px;font:14px 'DM Sans';color:#263c31;background:#fff;outline:none}
    .field input:focus,.field select:focus,.modal input:focus{border-color:#74917f}
    .button{border:0;border-radius:4px;padding:14px 22px;font:700 13px 'DM Sans';cursor:pointer;background:#315d4d;color:#fff;white-space:nowrap}
    .button.dark{background:#203a31;width:100%;margin-top:16px}
    .button.light{background:#fff;color:#617468;border:1px solid #e4e7df}
    .button:disabled{opacity:.45;cursor:not-allowed}
    .msg{font-size:13px;margin:14px 0 0}
    .msg.warn{color:#b17b68}
    .success{display:flex;gap:14px;align-items:flex-start;background:#edf2e9;color:#3f6a4f;padding:18px;margin-top:22px;border-radius:6px}
    .success b{font-size:14px}
    .success p{margin:5px 0 0;font-size:13px;line-height:1.6}
    .success button{margin-left:auto;border:0;background:none;color:#426a50;text-decoration:underline;font-size:12px;cursor:pointer}
    .results-title{margin:34px 0 16px;font-size:13px;color:#7c887d;font-weight:700;letter-spacing:.04em}
    .empty{margin-top:30px;padding:30px;background:#fffdf8;color:#8a9389;font-size:14px;text-align:center;border-radius:6px}
    .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
    .room{background:#fffdf8;padding:24px;box-shadow:0 8px 24px rgba(38,54,43,.04);border-radius:6px}
    .room-top b{display:block;font:600 18px Manrope;letter-spacing:-.03em}
    .room-top small{display:block;color:#9aa49a;font-size:12px;margin-top:5px}
    .room-meta{margin:16px 0;color:#6c7b70;font-size:13px}
    .room-meta span{display:flex;align-items:center;gap:8px}
    .room-price b{font:700 24px Manrope;color:#2c4a3c}
    .room-price small{margin-left:6px;color:#9aa49a;font-size:12px}
    .room-total{font-size:12px;color:#8a9389;margin-top:5px}
    .backdrop{position:fixed;inset:0;background:rgba(15,32,24,.42);z-index:60;display:grid;place-items:center;padding:20px}
    .modal{width:min(100%,450px);background:#fffdf8;padding:26px;border-radius:7px;box-shadow:0 25px 70px rgba(10,25,18,.24)}
    .modal h2{font:700 22px Manrope;letter-spacing:-.04em;margin:8px 0 6px;color:#34493b}
    .modal-text{font-size:13px;color:#89948b;margin:0 0 6px;line-height:1.6}
    .modal label{margin-top:16px}
    .actions{display:flex;justify-content:flex-end;gap:8px;margin-top:22px}
    @media(max-width:860px){.search{grid-template-columns:1fr 1fr}.search .button{grid-column:1/-1}.grid{grid-template-columns:1fr 1fr}}
    @media(max-width:560px){.search{grid-template-columns:1fr}.grid{grid-template-columns:1fr}.nav{padding:0 18px}}
  `]
})
export class BookingRequestComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);

  today = new Date().toISOString().slice(0, 10);
  checkIn = '';
  checkOut = '';
  guests = 2;

  rooms: Room[] = [];
  searched = false;
  loading = false;
  error = '';

  selected: Room | null = null;
  guestName = '';
  email = '';
  formError = '';
  sending = false;
  sentTo = '';

  ngOnInit(): void {
    const q = this.route.snapshot.queryParamMap;
    this.checkIn = q.get('checkIn') ?? '';
    this.checkOut = q.get('checkOut') ?? '';
    this.guests = Number(q.get('guests')) || 2;

    const user = this.auth.user();
    if (user) { this.guestName = user.name; this.email = user.email; }

    if (this.datesValid) this.search();
  }

  get nights(): number {
    if (!this.checkIn || !this.checkOut) return 0;
    return Math.round((new Date(this.checkOut).getTime() - new Date(this.checkIn).getTime()) / 86400000);
  }

  get datesValid(): boolean { return this.nights > 0; }

  search(): void {
    if (!this.datesValid) return;
    this.loading = true;
    this.error = '';
    this.api.get<Room[]>('public/rooms', { checkIn: this.checkIn, checkOut: this.checkOut }).subscribe({
      next: list => {
        this.rooms = list.filter(r => r.capacity >= this.guests);
        this.searched = true;
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load rooms right now. Please try again.';
        this.searched = true;
        this.loading = false;
      }
    });
  }

  openRequest(room: Room): void {
    this.selected = room;
    this.formError = '';
  }

  send(): void {
    if (!this.selected) return;
    this.sending = true;
    this.formError = '';
    this.api.post<{ _id: string }>('public/bookings', {
      guestName: this.guestName.trim(),
      email: this.email.trim(),
      room: this.selected._id,
      checkIn: this.checkIn,
      checkOut: this.checkOut,
      guests: this.guests
    }).subscribe({
      next: () => {
        this.sentTo = this.email.trim();
        this.selected = null;
        this.sending = false;
        this.search();
      },
      error: err => {
        this.formError = err?.error?.message || 'Could not send your request. Please try again.';
        this.sending = false;
      }
    });
  }
}