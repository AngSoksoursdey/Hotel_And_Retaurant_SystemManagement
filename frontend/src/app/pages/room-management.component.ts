import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { IconComponent } from '../shared/icon.component';

interface Room {
  _id: string; number: string; name: string; floor: number; rate: number; capacity: number;
  status: 'available' | 'occupied' | 'maintenance';
}
interface Booking {
  _id: string; guestName: string; email: string;
  room: { _id: string; number: string; name: string } | null;
  checkIn: string; checkOut: string; guests: number;
  status: 'pending' | 'confirmed' | 'rejected';
  checkInTime?: string; checkOutTime?: string;
}
type Tab = 'all' | 'available' | 'requests';

@Component({
  selector: 'luma-room-management',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  template: `
    <div class="page-wrap">
      <div class="page-heading">
        <div>
          <div class="eyebrow">HOTEL OPERATIONS</div>
          <h1>Room Management</h1>
          <p>View rooms, check availability and approve booking requests.</p>
        </div>
        <div class="heading-actions">
          <button class="button button-light" type="button" (click)="openNewBooking()"><luma-icon name="calendar" size="16"/> New booking</button>
          <button class="button button-primary" type="button" *ngIf="auth.isManager()" (click)="openAddRoom()"><luma-icon name="plus" size="16"/> Add room</button>
        </div>
      </div>

      <div class="summary-row">
        <div class="summary-card"><span class="summary-icon"><luma-icon name="bed" size="18"/></span><span><b>{{ rooms.length }}</b><small>Total rooms</small></span></div>
        <div class="summary-card"><span class="summary-icon"><luma-icon name="check" size="18"/></span><span><b>{{ availableRooms.length }}</b><small>Available now</small></span></div>
        <div class="summary-card"><span class="summary-icon warm"><luma-icon name="clock" size="18"/></span><span><b>{{ pendingCount }}</b><small>Pending requests</small></span></div>
      </div>

      <section class="panel">
        <div class="tabs">
          <button type="button" [class.active]="tab === 'all'" (click)="tab = 'all'">All rooms <span>{{ rooms.length }}</span></button>
          <button type="button" [class.active]="tab === 'available'" (click)="tab = 'available'">Available rooms <span>{{ availableRooms.length }}</span></button>
          <button type="button" [class.active]="tab === 'requests'" (click)="tab = 'requests'">Booking requests <span>{{ bookings.length }}</span></button>
        </div>

        <p class="load-error" *ngIf="error">{{ error }}</p>

        <div class="table-scroll" *ngIf="tab !== 'requests'">
          <table>
            <thead><tr><th>ROOM</th><th>FLOOR</th><th>NIGHTLY RATE</th><th>CAPACITY</th><th>STATUS</th></tr></thead>
            <tbody>
              <tr *ngFor="let r of visibleRooms">
                <td><b class="strong">{{ r.name }}</b><small class="sub">Room {{ r.number }}</small></td>
                <td>{{ r.floor }}</td>
                <td>{{ r.rate | currency:'USD':'symbol':'1.2-2' }}</td>
                <td>{{ r.capacity }} guests</td>
                <td><span class="status-pill" [ngClass]="r.status">{{ r.status | titlecase }}</span></td>
              </tr>
              <tr *ngIf="visibleRooms.length === 0"><td colspan="5" class="empty">No rooms to show.</td></tr>
            </tbody>
          </table>
        </div>

        <ng-container *ngIf="tab === 'requests'">
          <div class="filter-row">
            <select [(ngModel)]="bookingFilter" aria-label="Filter booking requests">
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div class="table-scroll">
            <table>
              <thead><tr><th>GUEST</th><th>ROOM</th><th>STAY</th><th>CHECK-IN / CHECK-OUT TIME</th><th>STATUS</th><th class="right">ACTION</th></tr></thead>
              <tbody>
                <tr *ngFor="let b of filteredBookings">
                  <td><b class="strong">{{ b.guestName }}</b><small class="sub">{{ b.email }}</small></td>
                  <td>{{ b.room ? b.room.name + ' · ' + b.room.number : '—' }}</td>
                  <td>{{ b.checkIn | date:'d MMM y' }} – {{ b.checkOut | date:'d MMM y' }}</td>
                  <td>
                    <ng-container *ngIf="b.status === 'confirmed'; else noTime">
                      {{ b.checkIn | date:'d MMM' }} at <b>{{ b.checkInTime }}</b> → {{ b.checkOut | date:'d MMM' }} at <b>{{ b.checkOutTime }}</b>
                    </ng-container>
                    <ng-template #noTime>—</ng-template>
                  </td>
                  <td><span class="status-pill" [ngClass]="b.status">{{ b.status | titlecase }}</span></td>
                  <td class="right">
                    <ng-container *ngIf="b.status === 'pending'">
                      <button class="mini ok" type="button" (click)="openConfirm(b)">Confirm</button>
                      <button class="mini no" type="button" (click)="reject(b)">Reject</button>
                    </ng-container>
                  </td>
                </tr>
                <tr *ngIf="filteredBookings.length === 0"><td colspan="6" class="empty">No booking requests to show.</td></tr>
              </tbody>
            </table>
          </div>
        </ng-container>
      </section>

      <div class="modal-backdrop" *ngIf="confirmTarget" (click)="confirmTarget = null">
        <section class="modal" (click)="$event.stopPropagation()">
          <div class="eyebrow">CONFIRM BOOKING</div>
          <h2>{{ confirmTarget.guestName }}</h2>
          <p class="modal-description">{{ confirmTarget.room?.name }} · {{ confirmTarget.room?.number }}, {{ confirmTarget.checkIn | date:'d MMM' }} – {{ confirmTarget.checkOut | date:'d MMM y' }}. Set the arrival and departure times for the guest.</p>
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

      <div class="modal-backdrop" *ngIf="addRoomOpen" (click)="addRoomOpen = false">
        <section class="modal" (click)="$event.stopPropagation()">
          <div class="eyebrow">NEW ROOM</div>
          <h2>Add room</h2>
          <form (ngSubmit)="saveRoom()">
            <label>ROOM NUMBER</label><input name="number" [(ngModel)]="newRoom.number" required placeholder="e.g. 105">
            <label>ROOM TYPE / NAME</label><input name="name" [(ngModel)]="newRoom.name" required placeholder="e.g. Deluxe King">
            <label>FLOOR</label><input name="floor" type="number" min="0" [(ngModel)]="newRoom.floor">
            <label>NIGHTLY RATE (USD)</label><input name="rate" type="number" min="0" [(ngModel)]="newRoom.rate" required>
            <label>CAPACITY (GUESTS)</label><input name="capacity" type="number" min="1" [(ngModel)]="newRoom.capacity">
            <p class="form-error" *ngIf="formError">{{ formError }}</p>
            <div class="modal-actions">
              <button class="button button-light" type="button" (click)="addRoomOpen = false">Cancel</button>
              <button class="button button-primary" type="submit" [disabled]="!newRoom.number.trim() || !newRoom.name.trim()">Save room</button>
            </div>
          </form>
        </section>
      </div>

      <div class="modal-backdrop" *ngIf="newBookingOpen" (click)="newBookingOpen = false">
        <section class="modal" (click)="$event.stopPropagation()">
          <div class="eyebrow">STAFF BOOKING</div>
          <h2>New booking</h2>
          <p class="modal-description">Book a room for a guest who called or walked in.</p>
          <form (ngSubmit)="saveBooking()">
            <label>GUEST NAME</label><input name="nbName" [(ngModel)]="nb.guestName" required placeholder="Guest full name">
            <label>EMAIL</label><input name="nbEmail" type="email" [(ngModel)]="nb.email" required placeholder="guest@example.com">
            <div class="two">
              <div><label>CHECK-IN DATE</label><input name="nbIn" type="date" [min]="today" [ngModel]="nb.checkIn" (ngModelChange)="nb.checkIn = $event; loadFreeRooms()" required></div>
              <div><label>CHECK-OUT DATE</label><input name="nbOut" type="date" [min]="nb.checkIn || today" [ngModel]="nb.checkOut" (ngModelChange)="nb.checkOut = $event; loadFreeRooms()" required></div>
            </div>
            <label>GUESTS</label><input name="nbGuests" type="number" min="1" [ngModel]="nb.guests" (ngModelChange)="nb.guests = $event; loadFreeRooms()">
            <label>ROOM</label>
            <select name="nbRoom" [(ngModel)]="nb.roomId" required>
              <option value="" disabled>{{ roomsHint }}</option>
              <option *ngFor="let r of freeRooms" [value]="r._id">{{ r.name }} · {{ r.number }} ({{ r.rate | currency:'USD':'symbol':'1.0-2' }}/night)</option>
            </select>
            <label>BOOKING STATUS</label>
            <select name="nbStatus" [(ngModel)]="nb.status">
              <option value="confirmed">Confirmed now</option>
              <option value="pending">Pending (confirm later)</option>
            </select>
            <div class="two" *ngIf="nb.status === 'confirmed'">
              <div><label>CHECK-IN TIME</label><input name="nbInTime" type="time" [(ngModel)]="nb.checkInTime" required></div>
              <div><label>CHECK-OUT TIME</label><input name="nbOutTime" type="time" [(ngModel)]="nb.checkOutTime" required></div>
            </div>
            <p class="form-error" *ngIf="formError">{{ formError }}</p>
            <div class="modal-actions">
              <button class="button button-light" type="button" (click)="newBookingOpen = false">Cancel</button>
              <button class="button button-primary" type="submit" [disabled]="!nb.roomId || !nb.guestName.trim() || !nb.email.trim()">Save booking</button>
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
    .panel{padding:0;overflow:hidden}
    .tabs{display:flex;gap:6px;padding:14px 18px 0;border-bottom:1px solid #edf0e9}
    .tabs button{border:0;background:transparent;padding:12px 14px;font:600 13px 'DM Sans';color:#8a968c;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}
    .tabs button span{margin-left:6px;background:#eef2eb;color:#6c8570;border-radius:10px;padding:2px 8px;font-size:11px}
    .tabs button.active{color:#315d4d;border-bottom-color:#315d4d}
    .filter-row{padding:14px 18px;display:flex;justify-content:flex-end}
    .filter-row select{border:1px solid #e9ede7;background:#fff;color:#7a887c;padding:10px 12px;border-radius:4px;font:12px 'DM Sans';outline:none}
    .load-error{color:#b17b68;font-size:13px;margin:14px 18px 0}
    .table-scroll{overflow-x:auto}
    table{border-collapse:collapse;width:100%;min-width:760px}
    th{text-align:left;background:#fafbf8;color:#9aa59a;font-size:10px;letter-spacing:.13em;font-weight:800;padding:14px 12px;border-top:1px solid #f0f2ed;border-bottom:1px solid #f0f2ed}
    td{padding:16px 12px;color:#718075;font-size:13px;border-bottom:1px solid #f1f3ee;white-space:nowrap}
    th:first-child,td:first-child{padding-left:18px}
    th.right,td.right{text-align:right;padding-right:18px}
    .strong{display:block;color:#43574a;font-size:14px}
    .sub{display:block;font-size:11px;color:#a0aaa0;margin-top:4px}
    .empty{text-align:center;padding:32px;color:#9aa59a}
    .status-pill{display:inline-flex;align-items:center;gap:5px;border-radius:20px;padding:6px 11px;font-size:11px;font-weight:700;background:#eef3ec;color:#66826a}
    .status-pill:before{content:'';width:4px;height:4px;border-radius:50%;background:currentColor}
    .status-pill.available,.status-pill.confirmed{background:#edf4ec;color:#618369}
    .status-pill.pending{background:#f7f0e5;color:#a98958}
    .status-pill.occupied{background:#edf1f4;color:#718a9c}
    .status-pill.maintenance,.status-pill.rejected{background:#f7ece8;color:#b17b68}
    .mini{border-radius:4px;padding:8px 12px;font:700 12px 'DM Sans';cursor:pointer;margin-left:6px;border:1px solid transparent}
    .mini.ok{background:#315d4d;color:#fff}
    .mini.no{background:#fff;color:#b17b68;border-color:#efd9d2}
    .toast{position:fixed;right:25px;bottom:25px;z-index:50;background:#203c30;color:#fff;border-radius:5px;padding:13px 16px;box-shadow:0 12px 28px rgba(24,47,35,.2);display:flex;align-items:center;gap:9px;font-size:13px}
    .toast button{border:0;background:transparent;color:#d9e2d8;font-size:17px;margin-left:9px;cursor:pointer}
    .modal-backdrop{position:fixed;inset:0;background:rgba(15,32,24,.42);z-index:60;display:grid;place-items:center;padding:20px}
    .modal{width:min(100%,450px);background:#fffdf8;padding:25px;border-radius:7px;box-shadow:0 25px 70px rgba(10,25,18,.24);max-height:90vh;overflow:auto}
    .modal h2{font:700 23px Manrope;letter-spacing:-.05em;margin:7px 0 0;color:#34493b}
    .modal-description{font-size:13px;color:#89948b;line-height:1.65;margin:13px 0 6px}
    .modal form label{display:block;font-size:10px;color:#7c8b7d;font-weight:800;letter-spacing:.14em;margin:14px 0 7px}
    .modal input,.modal select{width:100%;border:1px solid #e6ebe3;background:#fff;border-radius:4px;padding:12px;font:13px 'DM Sans';color:#405548;outline:none;box-sizing:border-box}
    .modal input:focus,.modal select:focus{border-color:#8ca58d}
    .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .heading-actions{display:flex;gap:9px;flex:none}
    .form-error{color:#b17b68;font-size:13px;margin:12px 0 0}
    .modal-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:22px}
    @media(max-width:680px){.page-heading{align-items:flex-start;flex-direction:column}.summary-row{grid-template-columns:1fr}}
  `]
})
export class RoomManagementComponent implements OnInit {
  private api = inject(ApiService);
  auth = inject(AuthService);

  rooms: Room[] = [];
  bookings: Booking[] = [];
  tab: Tab = 'all';
  bookingFilter: 'all' | 'pending' | 'confirmed' | 'rejected' = 'all';
  error = '';
  toast = '';
  formError = '';

  confirmTarget: Booking | null = null;
  confirmIn = '14:00';
  confirmOut = '12:00';

  addRoomOpen = false;
  newRoom = { number: '', name: '', floor: 1, rate: 0, capacity: 2 };

  today = new Date().toISOString().slice(0, 10);
  newBookingOpen = false;
  freeRooms: Array<{ _id: string; number: string; name: string; rate: number; capacity: number }> = [];
  nb = this.emptyBooking();

  private emptyBooking() {
    return { guestName: '', email: '', checkIn: '', checkOut: '', guests: 2, roomId: '', status: 'confirmed', checkInTime: '14:00', checkOutTime: '12:00' };
  }

  get nbDatesValid(): boolean {
    return !!this.nb.checkIn && !!this.nb.checkOut && new Date(this.nb.checkOut) > new Date(this.nb.checkIn);
  }

  get roomsHint(): string {
    if (!this.nbDatesValid) return 'Choose dates first';
    return this.freeRooms.length ? 'Select a room' : 'No rooms free for these dates';
  }

  openNewBooking(): void {
    this.nb = this.emptyBooking();
    this.freeRooms = [];
    this.formError = '';
    this.newBookingOpen = true;
  }

  // Shows only rooms that are free on the chosen dates and fit the guests
  loadFreeRooms(): void {
    this.nb.roomId = '';
    this.freeRooms = [];
    if (!this.nbDatesValid) return;
    this.api.get<Array<{ _id: string; number: string; name: string; rate: number; capacity: number }>>(
      'public/rooms', { checkIn: this.nb.checkIn, checkOut: this.nb.checkOut }
    ).subscribe({
      next: list => this.freeRooms = list.filter(r => r.capacity >= (Number(this.nb.guests) || 1)),
      error: () => this.formError = 'Could not load free rooms.'
    });
  }

  saveBooking(): void {
    this.formError = '';
    this.api.post<Booking>('bookings', {
      guestName: this.nb.guestName.trim(),
      email: this.nb.email.trim(),
      room: this.nb.roomId,
      checkIn: this.nb.checkIn,
      checkOut: this.nb.checkOut,
      guests: Number(this.nb.guests) || 1,
      status: this.nb.status,
      checkInTime: this.nb.checkInTime,
      checkOutTime: this.nb.checkOutTime
    }).subscribe({
      next: created => {
        this.bookings = [created, ...this.bookings];
        this.loadRooms();
        this.newBookingOpen = false;
        this.tab = 'requests';
        this.showToast(`Booking for ${created.guestName} saved.`);
      },
      error: err => this.formError = err?.error?.message || 'Could not save the booking.'
    });
  }

  ngOnInit(): void { this.load(); }

  get availableRooms(): Room[] { return this.rooms.filter(r => r.status === 'available'); }
  get visibleRooms(): Room[] { return this.tab === 'available' ? this.availableRooms : this.rooms; }
  get pendingCount(): number { return this.bookings.filter(b => b.status === 'pending').length; }
  get filteredBookings(): Booking[] {
    return this.bookingFilter === 'all' ? this.bookings : this.bookings.filter(b => b.status === this.bookingFilter);
  }

  private load(): void {
    this.error = '';
    this.loadRooms();
    this.api.get<Booking[]>('bookings').subscribe({
      next: list => this.bookings = list,
      error: () => this.error = 'Could not load bookings. Please sign in again.'
    });
  }

  private loadRooms(): void {
    this.api.get<Room[]>('rooms').subscribe({
      next: list => this.rooms = list,
      error: () => this.error = 'Could not load rooms. Please sign in again.'
    });
  }

  private showToast(message: string): void {
    this.toast = message;
    setTimeout(() => this.toast = '', 3500);
  }

  private replaceBooking(updated: Booking): void {
    this.bookings = this.bookings.map(b => b._id === updated._id ? updated : b);
  }

  openConfirm(booking: Booking): void {
    this.confirmTarget = booking;
    this.confirmIn = '14:00';
    this.confirmOut = '12:00';
    this.formError = '';
  }

  submitConfirm(): void {
    if (!this.confirmTarget) return;
    this.formError = '';
    const target = this.confirmTarget;
    this.api.patch<Booking>(`bookings/${target._id}/confirm`, { checkInTime: this.confirmIn, checkOutTime: this.confirmOut }).subscribe({
      next: updated => {
        this.replaceBooking(updated);
        this.loadRooms();
        this.confirmTarget = null;
        this.showToast(`Booking for ${updated.guestName} confirmed.`);
      },
      error: err => this.formError = err?.error?.message || 'Could not confirm the booking.'
    });
  }

  reject(booking: Booking): void {
    if (!window.confirm(`Reject the booking request from ${booking.guestName}?`)) return;
    this.api.patch<Booking>(`bookings/${booking._id}/reject`, {}).subscribe({
      next: updated => { this.replaceBooking(updated); this.showToast(`Booking for ${updated.guestName} rejected.`); },
      error: err => this.showToast(err?.error?.message || 'Could not reject the booking.')
    });
  }

  openAddRoom(): void {
    this.newRoom = { number: '', name: '', floor: 1, rate: 0, capacity: 2 };
    this.formError = '';
    this.addRoomOpen = true;
  }

  saveRoom(): void {
    this.formError = '';
    this.api.post<Room>('rooms', this.newRoom).subscribe({
      next: room => {
        this.rooms = [...this.rooms, room].sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }));
        this.addRoomOpen = false;
        this.showToast(`Room ${room.number} added.`);
      },
      error: err => this.formError = err?.error?.message || 'Could not add the room.'
    });
  }
}