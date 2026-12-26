import { CommonModule } from '@angular/common';
import { Component, ElementRef, HostListener, inject, OnDestroy, OnInit, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../core/api.service';
import { IconComponent } from './icon.component';

interface Note {
  id: string;
  type: 'booking' | 'food' | 'food-payment' | 'room-payment';
  title: string;
  detail: string;
  at: string;
}

const SEEN_KEY = 'luma_notifications_seen';

@Component({
  selector: 'luma-notification-bell',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="wrap">
      <button type="button" class="bell" (click)="toggle()" aria-label="Notifications">
        <luma-icon name="bell" size="18" />
        @if (unread() > 0) { <span class="badge">{{ unread() > 9 ? '9+' : unread() }}</span> }
      </button>

      @if (open()) {
        <div class="panel">
          <div class="panel-head">Notifications</div>
          @if (!notes().length) {
            <div class="empty">
              <strong>You're all caught up</strong>
              <p>New guest and order activity will appear here.</p>
            </div>
          } @else {
            <ul>
              @for (n of notes(); track n.id) {
                <li [class.new]="isNew(n)" (click)="go(n)">
                  <span class="dot" [ngClass]="n.type"></span>
                  <div class="text">
                    <strong>{{ n.title }}</strong>
                    <span>{{ n.detail }}</span>
                    <small>{{ ago(n.at) }}</small>
                  </div>
                </li>
              }
            </ul>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .wrap { position: relative; }
    .bell { position: relative; width: 40px; height: 40px; border: 0; background: transparent; border-radius: 10px; cursor: pointer; display: grid; place-items: center; color: #203a31; }
    .bell:hover { background: #eef1ee; }
    .badge { position: absolute; top: 2px; right: 2px; min-width: 18px; height: 18px; padding: 0 4px; box-sizing: border-box; border-radius: 9px; background: #c0392b; color: #fff; font: 700 11px 'DM Sans', sans-serif; display: grid; place-items: center; }
    .panel { position: absolute; right: 0; top: 48px; width: 360px; max-width: 92vw; background: #fff; border: 1px solid #e3e8e3; border-radius: 14px; box-shadow: 0 14px 40px rgba(20, 35, 29, .16); z-index: 60; overflow: hidden; font-family: 'DM Sans', sans-serif; }
    .panel-head { padding: 14px 18px; font: 700 15px 'Manrope', sans-serif; color: #203a31; border-bottom: 1px solid #eef1ee; }
    .empty { padding: 22px 18px; }
    .empty strong { color: #203a31; }
    .empty p { margin: 6px 0 0; color: #55695f; font-size: 14px; }
    ul { list-style: none; margin: 0; padding: 0; max-height: 380px; overflow: auto; }
    li { display: flex; gap: 12px; padding: 12px 18px; border-bottom: 1px solid #f1f4f1; cursor: pointer; }
    li:hover { background: #f8faf8; }
    li.new { background: #f1f7f3; }
    .dot { width: 10px; height: 10px; border-radius: 50%; margin-top: 6px; flex: none; background: #315d4d; }
    .dot.booking { background: #c28a2c; }
    .dot.food { background: #2f7d5b; }
    .dot.food-payment, .dot.room-payment { background: #2c6fb0; }
    .text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
    .text strong { font-size: 14px; color: #203a31; }
    .text span { font-size: 13px; color: #3d5248; }
    .text small { font-size: 12px; color: #6b8277; }
  `],
})
export class NotificationBellComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private router = inject(Router);
  private el = inject(ElementRef);

  notes = signal<Note[]>([]);
  open = signal(false);
  private lastSeen = signal(this.readSeen());
  private seenForPanel = 0; // what counted as "new" when the panel was opened
  private timer: ReturnType<typeof setInterval> | null = null;

  unread = computed(() => this.notes().filter((n) => new Date(n.at).getTime() > this.lastSeen()).length);

  ngOnInit() {
    this.load();
    this.timer = setInterval(() => this.load(), 30000);
  }
  ngOnDestroy() { if (this.timer) clearInterval(this.timer); }

  @HostListener('document:click', ['$event'])
  onDocClick(e: Event) {
    if (this.open() && !this.el.nativeElement.contains(e.target)) this.open.set(false);
  }

  load() {
    this.api.get<Note[]>('notifications').subscribe({
      next: (rows) => this.notes.set(rows),
      error: () => {},
    });
  }

  toggle() {
    const next = !this.open();
    this.open.set(next);
    if (next) {
      this.seenForPanel = this.lastSeen();
      this.load();
      const now = Date.now();
      this.lastSeen.set(now);
      this.saveSeen(now);
    }
  }

  isNew(n: Note) { return new Date(n.at).getTime() > this.seenForPanel; }

  go(n: Note) {
    this.open.set(false);
    const target =
      n.type === 'booking' ? '/app/hotel/rooms'
      : n.type === 'room-payment' ? '/app/hotel/payments'
      : '/app/restaurant/tables';
    void this.router.navigateByUrl(target);
  }

  ago(iso: string) {
    const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    return `${Math.floor(s / 86400)} d ago`;
  }

  private readSeen(): number {
    try { return Number(localStorage.getItem(SEEN_KEY)) || 0; } catch { return 0; }
  }
  private saveSeen(v: number) {
    try { localStorage.setItem(SEEN_KEY, String(v)); } catch {}
  }
}