import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { IconComponent } from '../shared/icon.component';

interface Row { [key: string]: string; }
interface Column { key: string; label: string; }
interface PageMeta { key: string; title: string; subtitle: string; eyebrow: string; action: string; }

@Component({
  selector: 'luma-workspace-page',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  template: `
    <div class="page-wrap">
      <div class="page-heading"><div><div class="eyebrow">{{ page.eyebrow }}</div><h1>{{ isDashboard ? 'Welcome back, ' + auth.user()?.name : page.title }}</h1><p>{{ page.subtitle }}</p></div><div class="heading-actions"><button class="button button-light" type="button" (click)="showFilters = !showFilters"><luma-icon name="filter" size="15"/> Filters</button><button class="button button-primary" type="button" (click)="primaryAction()"><luma-icon [name]="page.action.toLowerCase().includes('export') ? 'external' : page.action.toLowerCase().includes('save') ? 'check' : 'plus'" size="16"/> {{ page.action }}</button></div></div>

      <ng-container *ngIf="isDashboard; else dataPage">
        <div class="welcome-line"><span><luma-icon name="sun" size="15"/> Friday, December 11, 2026</span><span class="live-status"><i></i> LIVE PROPERTY SNAPSHOT</span></div>
        <section class="metric-grid">
          <article class="metric-card"><div class="metric-top"><span>{{ isRestaurant ? 'Gross sales today' : 'Today’s revenue' }}</span><span class="metric-icon sage"><luma-icon [name]="isRestaurant ? 'wallet' : 'chart'" size="17"/></span></div><div class="metric-value">{{ isRestaurant ? '$2,840' : '$4,680' }}</div><div class="metric-foot"><span class="trend-up">↗ 12.8%</span><span>vs. yesterday</span><div class="mini-bars"><i style="height:35%"></i><i style="height:55%"></i><i style="height:42%"></i><i style="height:72%"></i><i style="height:52%"></i><i style="height:90%"></i><i style="height:76%"></i></div></div></article>
          <article class="metric-card"><div class="metric-top"><span>{{ isRestaurant ? 'Active orders' : 'Occupancy rate' }}</span><span class="metric-icon sand"><luma-icon [name]="isRestaurant ? 'receipt' : 'bed'" size="17"/></span></div><div class="metric-value">{{ isRestaurant ? '18' : '82%' }}</div><div class="metric-foot"><span class="trend-up">{{ isRestaurant ? '6 in kitchen' : '↑ 6.4%' }}</span><span>{{ isRestaurant ? '12 ready / served' : 'compared to last week' }}</span><div class="metric-ring" [class.restaurant-ring]="isRestaurant"><span>{{ isRestaurant ? '18' : '82%' }}</span></div></div></article>
          <article class="metric-card"><div class="metric-top"><span>{{ isRestaurant ? 'Tables occupied' : 'Arrivals today' }}</span><span class="metric-icon blue"><luma-icon [name]="isRestaurant ? 'table' : 'calendar'" size="17"/></span></div><div class="metric-value">{{ isRestaurant ? '12 / 20' : '14' }}</div><div class="metric-foot"><span class="trend-neutral">{{ isRestaurant ? '8 tables available' : '8 departures' }}</span><span>{{ isRestaurant ? 'Dining room capacity' : 'Guest movement' }}</span><div class="metric-progress"><i [style.width.%]="isRestaurant ? 60 : 64"></i></div></div></article>
          <article class="metric-card"><div class="metric-top"><span>{{ isRestaurant ? 'Low stock items' : 'Pending bookings' }}</span><span class="metric-icon rose"><luma-icon [name]="isRestaurant ? 'package' : 'clock'" size="17"/></span></div><div class="metric-value">{{ isRestaurant ? '4' : '7' }}</div><div class="metric-foot"><span class="trend-warn">{{ isRestaurant ? 'Needs attention' : '3 need confirmation' }}</span><span>{{ isRestaurant ? 'Across 2 categories' : 'Awaiting action' }}</span><button class="tiny-link" type="button" (click)="setToast(isRestaurant ? 'Inventory attention list opened.' : 'Pending booking queue opened.')">Review <luma-icon name="arrow" size="11"/></button></div></article>
        </section>

        <section class="dashboard-grid">
          <article class="panel revenue-panel"><div class="panel-heading"><div><h3>{{ isRestaurant ? 'Sales performance' : 'Revenue overview' }}</h3><p>{{ isRestaurant ? 'Your restaurant’s daily sales trend.' : 'A look at how your property is performing.' }}</p></div><select [(ngModel)]="chartRange" aria-label="Chart time range"><option>Last 7 days</option><option>Last 30 days</option><option>This year</option></select></div><div class="chart-summary"><strong>{{ isRestaurant ? '$18,420' : '$32,840' }}</strong><span class="trend-up">↗ 8.6%</span><small>vs. previous period</small></div><div class="chart"><div class="chart-y"><span>$5k</span><span>$4k</span><span>$3k</span><span>$2k</span><span>$1k</span></div><div class="chart-plot"><div class="grid-lines"><i></i><i></i><i></i><i></i><i></i></div><svg viewBox="0 0 620 190" preserveAspectRatio="none" role="img" aria-label="Revenue trend chart"><defs><linearGradient id="fillArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#7da28a" stop-opacity=".25"/><stop offset="100%" stop-color="#7da28a" stop-opacity="0"/></linearGradient></defs><path d="M0 142 C40 132 48 110 88 118 S140 145 180 104 S237 85 268 97 S310 72 355 87 S404 103 444 60 S505 74 534 47 S584 54 620 21 L620 190 L0 190Z" fill="url(#fillArea)"/><path d="M0 142 C40 132 48 110 88 118 S140 145 180 104 S237 85 268 97 S310 72 355 87 S404 103 444 60 S505 74 534 47 S584 54 620 21" fill="none" stroke="#5e896e" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/><circle cx="444" cy="60" r="4.5" fill="#fff" stroke="#5e896e" stroke-width="2" vector-effect="non-scaling-stroke"/></svg><div class="chart-x"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div><div class="chart-legend"><span><i></i> Revenue</span><span><i class="legend-muted"></i> Previous period</span></div></article>
          <article class="panel occupancy-panel"><div class="panel-heading"><div><h3>{{ isRestaurant ? 'Order mix' : 'Room mix' }}</h3><p>{{ isRestaurant ? 'Orders by service type.' : 'Current room distribution.' }}</p></div><button class="more-btn" type="button" (click)="setToast('Detailed breakdown will be available in reports.')"><luma-icon name="more" size="18"/></button></div><div class="donut-wrap"><div class="donut" [class.food-donut]="isRestaurant"><div><b>{{ isRestaurant ? '186' : '64' }}</b><small>{{ isRestaurant ? 'Orders' : 'Rooms' }}</small></div></div></div><div class="legend-list"><div><span><i class="legend-dot green"></i>{{ isRestaurant ? 'Dine-in' : 'Occupied' }}</span><b>{{ isRestaurant ? '58%' : '82%' }}</b></div><div><span><i class="legend-dot gold"></i>{{ isRestaurant ? 'Takeaway' : 'Available' }}</span><b>{{ isRestaurant ? '27%' : '12%' }}</b></div><div><span><i class="legend-dot pale"></i>{{ isRestaurant ? 'Room service' : 'Maintenance' }}</span><b>{{ isRestaurant ? '15%' : '6%' }}</b></div></div></article>
        </section>
        <section class="panel activity-panel"><div class="panel-heading"><div><h3>{{ isRestaurant ? 'Recent orders' : 'Today’s arrivals' }}</h3><p>{{ isRestaurant ? 'Keep an eye on service as it happens.' : 'A quick look at guests arriving today.' }}</p></div><button class="text-action" type="button" (click)="setToast('The full activity list is available from the navigation menu.')">View all <luma-icon name="arrow" size="13"/></button></div><div class="table-scroll"><table><thead><tr><th>{{ isRestaurant ? 'ORDER' : 'GUEST' }}</th><th>{{ isRestaurant ? 'TABLE / TYPE' : 'ROOM' }}</th><th>{{ isRestaurant ? 'ITEMS' : 'STAY' }}</th><th>{{ isRestaurant ? 'TOTAL' : 'ARRIVAL' }}</th><th>STATUS</th><th></th></tr></thead><tbody><tr *ngFor="let row of dashboardRows"><td><div class="person-cell"><span class="initial-avatar">{{ row.initials }}</span><span><b>{{ row.name }}</b><small>{{ row.id }}</small></span></div></td><td>{{ row.place }}</td><td>{{ row.detail }}</td><td class="amount-cell">{{ row.amount }}</td><td><span class="status-pill" [ngClass]="row.statusClass">{{ row.status }}</span></td><td><button class="row-more" type="button" (click)="setToast('Record details opened in preview mode.')"><luma-icon name="more" size="16"/></button></td></tr></tbody></table></div></section>
        <div class="toast" *ngIf="toast"><luma-icon name="check" size="15"/> {{ toast }} <button (click)="toast = ''" type="button">×</button></div>
      </ng-container>

      <ng-template #dataPage>
        <div class="page-summary-row"><div class="summary-chip"><span class="summary-chip-icon"><luma-icon [name]="summaryIcon" size="17"/></span><span><b>{{ summaryValue }}</b><small>{{ summaryLabel }}</small></span></div><div class="summary-chip"><span class="summary-chip-icon warm"><luma-icon name="clock" size="17"/></span><span><b>{{ secondaryValue }}</b><small>{{ secondaryLabel }}</small></span></div><div class="summary-chip note-chip"><luma-icon name="sparkles" size="16"/><span>{{ helperText }}</span></div></div>
        <section class="panel data-panel"><div class="data-toolbar"><div class="search-field"><luma-icon name="search" size="16"/><input type="search" [(ngModel)]="searchTerm" [placeholder]="'Search ' + searchLabel.toLowerCase() + '...'" aria-label="Search records"></div><div class="toolbar-right"><select [(ngModel)]="statusFilter" aria-label="Filter by status"><option value="All">All statuses</option><option>Confirmed</option><option>Pending</option><option>Available</option><option>Occupied</option><option>Reserved</option><option>Maintenance</option><option>Checked in</option><option>Cancelled</option><option>Paid</option><option>Preparing</option><option>In progress</option><option>Ready</option><option>Completed</option><option>In stock</option><option>Low stock</option><option>Active</option><option>On leave</option></select><button class="button button-light export-button" type="button" (click)="setToast('Export preview prepared. Connect the backend to generate a live export.')"><luma-icon name="external" size="14"/> Export</button></div></div>
          <div class="table-scroll"><table class="records-table"><thead><tr><th *ngFor="let col of columns">{{ col.label }}</th><th class="actions-head">ACTION</th></tr></thead><tbody><tr *ngFor="let row of filteredRows"><td *ngFor="let col of columns"><ng-container [ngSwitch]="col.key"><span *ngSwitchCase="'status'" class="status-pill" [ngClass]="statusClass(row[col.key])">{{ row[col.key] }}</span><span *ngSwitchCase="'amount'" class="amount-cell">{{ row[col.key] }}</span><span *ngSwitchCase="'name'"><b class="record-name">{{ row[col.key] }}</b><small class="record-sub">{{ row['sub'] || row['id'] || '' }}</small></span><span *ngSwitchDefault>{{ row[col.key] }}</span></ng-container></td><td><button class="row-action" type="button" (click)="setToast('Selected ' + (row['name'] || row['id'] || 'record') + ' for preview.')"><luma-icon name="more" size="17"/></button></td></tr><tr *ngIf="filteredRows.length === 0"><td [attr.colspan]="columns.length + 1" class="empty-table">No matching records found.</td></tr></tbody></table></div>
          <div class="table-footer"><span>Showing {{ filteredRows.length }} of {{ rows.length }} records</span><div><button type="button" disabled>Previous</button><button type="button" class="page-current">1</button><button type="button" disabled>Next</button></div></div>
        </section>
        <div class="toast" *ngIf="toast"><luma-icon name="check" size="15"/> {{ toast }} <button (click)="toast = ''" type="button">×</button></div>
      </ng-template>

      <div class="modal-backdrop" *ngIf="modalOpen" (click)="closeModal()"><section class="modal" (click)="$event.stopPropagation()"><div class="modal-top"><div><div class="eyebrow">QUICK CREATE</div><h2>{{ page.action }}</h2></div><button type="button" (click)="closeModal()" class="close-modal"><luma-icon name="close" size="19"/></button></div><p class="modal-description">Add a new record to your Luma House workspace. This is demo-only until the backend is connected.</p><form (ngSubmit)="saveModal()">
   <ng-container *ngIf="page.key === 'users'; else genericFields">
     <label>FULL NAME</label><input name="entryName" [(ngModel)]="entryName" required placeholder="e.g. Lina Sok">
     <label>EMAIL</label><input name="entryEmail" type="email" [(ngModel)]="entryEmail" required placeholder="name@lumahouse.com">
     <label>PASSWORD</label><input name="entryPassword" type="password" [(ngModel)]="entryPassword" required placeholder="At least 6 characters">
     <label>ROLE</label><select name="entryRole" [(ngModel)]="entryRole"><option value="staff">Staff</option><option value="manager">Manager</option></select>
   </ng-container>
   <ng-template #genericFields>
     <label>NAME / DESCRIPTION</label><input name="entryName" [(ngModel)]="entryName" required placeholder="Enter a name or short description"><label>NOTES</label><textarea name="entryNotes" [(ngModel)]="entryNotes" rows="3" placeholder="Add any useful details..."></textarea>
  </ng-template>
   <p class="form-error" *ngIf="formError">{{ formError }}</p>
  <div class="modal-actions"><button class="button button-light" type="button" (click)="closeModal()">Cancel</button><button class="button button-primary"type="submit" [disabled]="!entryName.trim() || (page.key === 'users' && (!entryEmail.trim() || entryPassword.length < 6))">Save record <luma-icon name="arrow" size="14"/></button></div></form></section></div>
    </div>
  `,
  styles: [`
    :host{display:block}.page-wrap{max-width:1500px;margin:0 auto}.page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin-bottom:22px}.eyebrow{font-size:11px;letter-spacing:.2em;color:#a28c68;font-weight:800}.page-heading h1{font:600 clamp(30px,3vw,38px)/1.2 Manrope;letter-spacing:-.055em;color:#293e33;margin:9px 0 6px}.page-heading p{font-size:14px;color:#89958b;margin:0}.heading-actions{display:flex;gap:9px;flex:none}.button{border:0;border-radius:4px; padding:13px 18px;display:inline-flex;align-items:center;justify-content:center;gap:8px;font:700 12px 'DM Sans';cursor:pointer;white-space:nowrap}.button-light{background:#fff;color:#617468;border:1px solid #e9ede5}.button-primary{background:#315d4d;color:white;box-shadow:0 4px 9px rgba(49,93,77,.12)}.button:hover{filter:brightness(.97)}.welcome-line{display:flex;align-items:center;justify-content:space-between;margin:5px 0 15px}.welcome-line>span:first-child{display:flex;align-items:center;gap:7px;color:#879488;font-size:9px}.live-status{font-size:7px;letter-spacing:.17em;color:#89988d;display:flex;align-items:center;gap:7px}.live-status i{width:5px;height:5px;border-radius:50%;background:#79a17a;box-shadow:0 0 0 3px #e3eee2}.metric-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:13px}.metric-card,.panel,.summary-chip{background:#fff;border:1px solid #edf0e9;box-shadow:0 3px 13px rgba(30,53,39,.025);border-radius:6px}.metric-card{padding:17px 17px 14px;min-width:0}.metric-top{display:flex;align-items:center;justify-content:space-between;color:#7b887e;font-size:9px}.metric-icon{width:31px;height:31px;display:grid;place-items:center;border-radius:9px}.metric-icon.sage{background:#eaf1e9;color:#5e8165}.metric-icon.sand{background:#f3eee4;color:#a38a61}.metric-icon.blue{background:#eaf0f3;color:#6c8999}.metric-icon.rose{background:#f5ece8;color:#ad806d}.metric-value{font:700 27px Manrope;letter-spacing:-.06em;color:#2a4035;margin:12px 0 13px}.metric-foot{min-height:25px;display:flex;align-items:center;gap:6px;position:relative;flex-wrap:wrap;color:#a0aaa0;font-size:8px}.trend-up{color:#5f906d;font-weight:700}.trend-neutral{color:#788e7b;font-weight:700}.trend-warn{color:#b18760;font-weight:700}.mini-bars{height:22px;display:flex;align-items:flex-end;gap:3px;margin-left:auto}.mini-bars i{display:block;width:4px;background:#9eb7a0;border-radius:2px 2px 0 0}.metric-ring{margin-left:auto;width:25px;height:25px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#70977a 0 82%,#e9eee7 82%)}.metric-ring:before{content:'';position:absolute;width:17px;height:17px;border-radius:50%;background:#fff}.metric-ring span{position:relative;font-size:0}.restaurant-ring{background:conic-gradient(#70977a 0 68%,#e9eee7 68%)}.metric-progress{height:4px;background:#edf0ea;border-radius:6px;width:55px;margin-left:auto;overflow:hidden}.metric-progress i{display:block;height:100%;background:#91ac91;border-radius:6px}.tiny-link{display:inline-flex;align-items:center;gap:4px;color:#5c8067;text-decoration:none;margin-left:auto;font-size:8px}.dashboard-grid{display:grid;grid-template-columns:1.65fr 1fr;gap:13px;margin-top:13px}.panel{padding:19px 20px;min-width:0}.panel-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:15px}.panel-heading h3{font:700 12px Manrope;color:#34483b;margin:0}.panel-heading p{font-size:8px;color:#9ba69c;margin:5px 0 0}.panel-heading select,.toolbar-right select{border:1px solid #e9ede7;background:#fff;color:#7a887c;padding:11px 12px;border-radius:4px;font:12px 'DM Sans';outline:none}.chart-summary{display:flex;align-items:baseline;gap:10px;margin:18px 0 0}.chart-summary strong{font:700 23px Manrope;letter-spacing:-.05em;color:#294237}.chart-summary span{font-size:8px}.chart-summary small{font-size:8px;color:#a2aca2}.chart{height:174px;display:flex;margin-top:9px}.chart-y{width:30px;display:flex;flex-direction:column;justify-content:space-between;padding:0 0 25px;color:#a4aea4;font-size:7px}.chart-plot{position:relative;flex:1;height:100%}.grid-lines{position:absolute;inset:0 0 25px;display:flex;flex-direction:column;justify-content:space-between}.grid-lines i{height:1px;background:#eff2ed}.chart-plot svg{position:absolute;inset:0 0 24px;width:100%;height:calc(100% - 24px);overflow:visible}.chart-x{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;color:#a4aea4;font-size:7px}.chart-legend{display:flex;gap:18px;color:#9ba69b;font-size:7px;margin-top:9px}.chart-legend span{display:flex;align-items:center;gap:6px}.chart-legend i{width:7px;height:7px;border-radius:50%;background:#6f9879}.chart-legend .legend-muted{background:#d9e3d8}.more-btn{border:0;background:transparent;color:#99a59a;cursor:pointer}.donut-wrap{display:grid;place-items:center;padding:24px 0 15px}.donut{width:142px;height:142px;border-radius:50%;background:conic-gradient(#719679 0 82%,#c5ad82 82% 94%,#e9eee7 94%);display:grid;place-items:center;position:relative}.donut:before{content:'';position:absolute;inset:15px;border-radius:50%;background:#fff}.donut>div{z-index:1;text-align:center}.donut b{display:block;font:700 25px Manrope;color:#314b3a;letter-spacing:-.06em}.donut small{display:block;color:#98a398;font-size:8px;margin-top:2px}.food-donut{background:conic-gradient(#719679 0 58%,#c5ad82 58% 85%,#e9eee7 85%)}.legend-list{display:flex;flex-direction:column;gap:10px;border-top:1px solid #eff1ec;padding-top:13px}.legend-list>div{display:flex;justify-content:space-between;align-items:center;font-size:8px;color:#889489}.legend-list span{display:flex;align-items:center;gap:8px}.legend-list b{color:#55675a;font-size:8px}.legend-dot{width:7px;height:7px;border-radius:50%}.legend-dot.green{background:#719679}.legend-dot.gold{background:#c5ad82}.legend-dot.pale{background:#dfe8dc}.activity-panel{margin-top:13px;padding-bottom:4px}.text-action{display:flex;align-items:center;gap:8px;border:0;background:transparent;color:#668671;font-weight:700;font-size:8px;cursor:pointer}.table-scroll{overflow-x:auto;margin-top:15px}table{border-collapse:collapse;width:100%;min-width:690px}th{text-align:left;background:#fafbf8;color:#9aa59a;font-size:10px;letter-spacing:.13em;font-weight:800;padding:14px 12px;border-top:1px solid #f0f2ed;border-bottom:1px solid #f0f2ed}td{padding:12px;color:#718075;font-size:13px;border-bottom:1px solid #f1f3ee;white-space:nowrap}.person-cell{display:flex;align-items:center;gap:9px}.initial-avatar{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#e8eee5;color:#59715d;font-size:8px;font-weight:800}.person-cell b,.person-cell small{display:block}.person-cell b{font-size:8px;color:#43564a}.person-cell small{font-size:7px;color:#a0aaa0;margin-top:3px}.amount-cell{font-weight:700;color:#435c4b}.status-pill{display:inline-flex;align-items:center;gap:5px;border-radius:20px;padding:6px 11px;font-size:11px;font-weight:700;background:#eef3ec;color:#66826a}.status-pill:before{content:'';width:4px;height:4px;border-radius:50%;background:currentColor}.status-pill.confirmed,.status-pill.ready,.status-pill.available,.status-pill.active,.status-pill.paid{background:#edf4ec;color:#618369}.status-pill.pending,.status-pill.reserved,.status-pill.in-progress{background:#f7f0e5;color:#a98958}.status-pill.occupied,.status-pill.preparing{background:#edf1f4;color:#718a9c}.status-pill.low-stock,.status-pill.cancelled,.status-pill.maintenance{background:#f7ece8;color:#b17b68}.row-more,.row-action{border:0;background:transparent;color:#9aa69c;cursor:pointer}.page-summary-row{display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:12px;margin:24px 0 14px}.summary-chip{min-height:67px;display:flex;align-items:center;padding:12px 15px;gap:11px}.summary-chip-icon{width:32px;height:32px;border-radius:9px;background:#eaf1e9;color:#69876b;display:grid;place-items:center;flex:none}.summary-chip-icon.warm{background:#f4efe5;color:#aa9169}.summary-chip b,.summary-chip small{display:block}.summary-chip b{font:700 22px Manrope;color:#3d5344}.summary-chip small{font-size:11px;color:#98a397;margin-top:3px}.note-chip{background:#f4f6f0;border-color:#e9eee5;color:#6e866d;font-size:12px;line-height:1.5}.note-chip>luma-icon{flex:none}.data-panel{padding:0}.data-toolbar{padding:16px 18px;display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #edf0e9}.search-field{height:34px;width:min(280px,100%);display:flex;align-items:center;gap:8px;border:1px solid #e9ede6;border-radius:4px;padding:0 10px;color:#a2ada2}.search-field input{border:0;outline:0;min-width:0;width:100%;font:13px 'DM Sans';color:#415548}.search-field input::placeholder{color:#a9b2a9}.toolbar-right{display:flex;align-items:center;gap:8px}.export-button{padding:9px 11px}.records-table{min-width:700px}.records-table td{padding:18px 12px}.records-table th:first-child,.records-table td:first-child{padding-left:18px}.record-name{display:block;color:#43574a;font-size:14px}.record-sub{display:block;font-size:11px;color:#a0aaa0;margin-top:4px}.actions-head{text-align:right;padding-right:19px}.row-action{display:block;margin-left:auto}.empty-table{text-align:center;padding:32px;color:#9aa59a}.table-footer{display:flex;align-items:center;justify-content:space-between; padding:15px 18px;color:#99a49a;font-size:12px}.table-footer>div{display:flex;gap:5px}.table-footer button{background:#fff;border:1px solid #e9ede6;border-radius:3px;padding:6px 9px;color:#a4ada4;font-size:8px}.table-footer button.page-current{background:#315d4d;color:white;border-color:#315d4d}.table-footer button:disabled{opacity:.55}.toast{position:fixed;right:25px;bottom:25px;z-index:50;background:#203c30;color:white;border-radius:5px;padding:13px 16px;box-shadow:0 12px 28px rgba(24,47,35,.2);display:flex;align-items:center;gap:9px;font-size:9px}.toast luma-icon{color:#b8d2b5}.toast button{border:0;background:transparent;color:#d9e2d8;font-size:17px;margin-left:9px;cursor:pointer}.modal-backdrop{position:fixed;inset:0;background:rgba(15,32,24,.42);z-index:60;display:grid;place-items:center;padding:20px}.modal{width:min(100%,450px);background:#fffdf8;padding:25px;border-radius:7px;box-shadow:0 25px 70px rgba(10,25,18,.24)}.modal-top{display:flex;justify-content:space-between;align-items:flex-start}.modal-top h2{font:700 23px Manrope;letter-spacing:-.05em;margin:7px 0 0;color:#34493b}.close-modal{border:0;background:#f0f2ec;color:#78877a;border-radius:50%;width:31px;height:31px;display:grid;place-items:center;cursor:pointer}.modal-description{font-size:10px;color:#89948b;line-height:1.65;margin:13px 0 19px}.modal form label{display:block;font-size:8px;color:#7c8b7d;font-weight:800;letter-spacing:.14em;margin:14px 0 7px}.modal input,.modal textarea{width:100%;border:1px solid #e6ebe3;background:#fff;border-radius:4px;padding:11px;font:10px 'DM Sans';color:#405548;outline:none;resize:vertical}.modal input:focus,.modal textarea:focus{border-color:#8ca58d}.modal-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:22px}.modal-actions button:disabled{opacity:.45;cursor:not-allowed}
    @media(max-width:1000px){.metric-grid{grid-template-columns:repeat(2,1fr)}.dashboard-grid{grid-template-columns:1fr 1fr}.metric-card{padding:14px}.metric-foot{font-size:7px}.page-summary-row{grid-template-columns:1fr 1fr}.note-chip{grid-column:1/-1}.workspace-content{padding-left:20px;padding-right:20px}}
    @media(max-width:680px){.page-heading{align-items:flex-start;flex-direction:column}.page-heading h1{font-size:26px}.heading-actions{width:100%}.heading-actions button{flex:1}.welcome-line{margin-top:15px}.metric-grid{gap:8px}.metric-card{padding:12px}.metric-top{font-size:8px}.metric-value{font-size:23px;margin:9px 0}.metric-foot{gap:4px;font-size:7px}.mini-bars{display:none}.dashboard-grid{grid-template-columns:1fr}.panel{padding:15px}.revenue-panel{min-height:320px}.occupancy-panel{min-height:300px}.page-summary-row{grid-template-columns:1fr 1fr;gap:8px}.summary-chip{padding:10px}.note-chip{grid-column:1/-1}.data-toolbar{align-items:stretch;flex-direction:column}.search-field{width:100%}.toolbar-right{justify-content:space-between}.toolbar-right select{flex:1}.export-button{flex:none}.table-footer{font-size:7px}.chart{height:160px}.live-status{font-size:6px}.toast{left:15px;right:15px;bottom:15px}.modal{padding:20px}}
  `]
})
export class WorkspacePageComponent implements OnInit, OnDestroy {
  page: PageMeta = { key: 'hotel-dashboard', title: 'Good morning, Alex', subtitle: '', eyebrow: 'HOTEL OVERVIEW', action: 'New booking' };
  private routeSub?: Subscription;
  private api = inject(ApiService);
  auth = inject(AuthService);
  searchTerm = '';
  statusFilter = 'All';
  chartRange = 'Last 7 days';
  showFilters = false;
  modalOpen = false;
  entryName = '';
  entryNotes = '';
  entryEmail = '';
  entryPassword = '';
  entryRole = 'staff';
  formError = '';
  toast = '';
  rows: Row[] = [];
  columns: Column[] = [];
  dashboardRows: Array<{ initials: string; name: string; id: string; place: string; detail: string; amount: string; status: string; statusClass: string }> = [];

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.routeSub = this.route.data.subscribe(data => {
      this.page = data as PageMeta;
      this.prepareData();
    });
  }

  ngOnDestroy(): void { this.routeSub?.unsubscribe(); }

  get isRestaurant(): boolean { return this.page.key.startsWith('restaurant') || ['orders', 'tables', 'menu', 'inventory', 'staff'].includes(this.page.key); }
  get isDashboard(): boolean { return this.page.key === 'hotel-dashboard' || this.page.key === 'restaurant-dashboard'; }
  get searchLabel(): string { return this.page.key === 'rooms' ? 'rooms' : this.page.key === 'bookings' ? 'reservations' : this.page.key === 'users' ? 'users' : this.isRestaurant ? this.page.key : 'transactions'; }
  get filteredRows(): Row[] {
    const term = this.searchTerm.toLowerCase().trim();
    return this.rows.filter(row => {
      const matchesText = !term || Object.values(row).join(' ').toLowerCase().includes(term);
      const status = row['status'] ?? '';
      const matchesStatus = this.statusFilter === 'All' || status.toLowerCase() === this.statusFilter.toLowerCase();
      return matchesText && matchesStatus;
    });
  }
  get summaryIcon(): string { return this.isRestaurant ? 'utensils' : 'bed'; }
  get summaryValue(): string { return this.page.key === 'rooms' ? '64' : this.page.key === 'bookings' ? '128' : this.page.key === 'orders' ? '186' : this.page.key === 'tables' ? '20' : this.page.key === 'inventory' ? '42' : this.page.key === 'staff' ? '18' : this.page.key === 'users' ? String(this.rows.length) : '$32,840'; }
  get summaryLabel(): string { return this.page.key === 'rooms' ? 'Total rooms' : this.page.key === 'bookings' ? 'Total reservations' : this.page.key === 'orders' ? 'Orders today' : this.page.key === 'tables' ? 'Dining tables' : this.page.key === 'inventory' ? 'Tracked ingredients' : this.page.key === 'staff' ? 'Team members' : this.page.key === 'users' ? 'Total users' : 'Gross revenue this month'; }
  get secondaryValue(): string { return this.page.key === 'rooms' ? '52' : this.page.key === 'bookings' ? '14' : this.page.key === 'orders' ? '18' : this.page.key === 'tables' ? '12' : this.page.key === 'inventory' ? '4' : this.page.key === 'staff' ? '12' : this.page.key === 'users' ? String(this.rows.filter(r => r['status'] === 'Active').length) : '82%'; }
  get secondaryLabel(): string { return this.page.key === 'rooms' ? 'Ready to sell' : this.page.key === 'bookings' ? 'Arrivals today' : this.page.key === 'orders' ? 'In progress' : this.page.key === 'tables' ? 'Currently occupied' : this.page.key === 'inventory' ? 'Items running low' : this.page.key === 'staff' ? 'On shift today' : this.page.key === 'users' ? 'Active users' : 'Occupancy rate'; }
  get helperText(): string { return this.isRestaurant ? 'Review service activity and keep an eye on operational tasks.' : 'A clear view of arrivals, room status and guest account activity.'; }

  statusClass(status: string): string { return status.toLowerCase().replace(/\s+/g, '-'); }
  primaryAction(): void {
    if (this.page.action.toLowerCase().includes('export')) { this.setToast('Export preview prepared. Connect the backend to generate a live report.'); return; }
    this.openModal();
  }
  openModal(): void {
    this.entryName = ''; this.entryNotes = ''; this.entryEmail = ''; this.entryPassword = ''; this.entryRole = 'staff'; this.formError = '';
    this.modalOpen = true;
  }
  closeModal(): void { this.modalOpen = false; }
  saveModal(): void {
    if (this.page.key === 'users') { this.saveUser(); return; }
    const name = this.entryName.trim();
    if (!name) return;
    this.toast = `${name} added to this demo view. Connect the API to save it permanently.`;
    this.modalOpen = false;
    if (!this.isDashboard && this.columns.length) {
      const created: Row = {};
      this.columns.forEach((column, index) => created[column.key] = index === 0 ? name : column.key === 'status' ? 'Pending' : column.key === 'amount' ? '—' : this.entryNotes || 'New record');
      this.rows = [created, ...this.rows];
    }
  }
  setToast(message: string): void { this.toast = message; }

  private toUserRow(u: any): Row {
    return {
      name: u.name,
      sub: 'USR-' + String(u._id).slice(-6).toUpperCase(),
      role: u.role === 'manager' ? 'Manager' : 'Staff',
      email: u.email,
      created: new Date(u.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: u.active ? 'Active' : 'Inactive'
    };
  }

  private loadUsers(): void {
    this.rows = [];
    this.api.get<any[]>('users').subscribe({
      next: list => this.rows = list.map(u => this.toUserRow(u)),
      error: () => this.setToast('Could not load users from the server.')
    });
  }

  private saveUser(): void {
    this.formError = '';
    this.api.post<any>('users', {
      name: this.entryName.trim(),
      email: this.entryEmail.trim(),
      password: this.entryPassword,
      role: this.entryRole
    }).subscribe({
      next: user => {
        this.rows = [this.toUserRow(user), ...this.rows];
        this.modalOpen = false;
        this.toast = `${user.name} was added.`;
      },
      error: err => this.formError = err?.error?.message || 'Could not add the user.'
    });
  }

  private prepareData(): void {
    const key = this.page.key;
    if (this.isDashboard) {
      this.dashboardRows = key === 'restaurant-dashboard' ? [
        { initials: 'JM', name: 'Jamie Miller', id: 'ORD-0248', place: 'Table 06', detail: '3 items', amount: '$42.50', status: 'Preparing', statusClass: 'preparing' },
        { initials: 'SL', name: 'Sokha Lim', id: 'ORD-0247', place: 'Takeaway', detail: '2 items', amount: '$28.00', status: 'Ready', statusClass: 'ready' },
        { initials: 'DP', name: 'Daniel Park', id: 'ORD-0246', place: 'Room 205', detail: '4 items', amount: '$64.25', status: 'In progress', statusClass: 'in-progress' }
      ] : [
        { initials: 'JM', name: 'Jamie Miller', id: 'BK-10248', place: 'Suite 204', detail: '2 nights', amount: '10:30 AM', status: 'Checked in', statusClass: 'confirmed' },
        { initials: 'SL', name: 'Sokha Lim', id: 'BK-10247', place: 'Deluxe 108', detail: '3 nights', amount: '11:00 AM', status: 'Confirmed', statusClass: 'confirmed' },
        { initials: 'DP', name: 'Daniel Park', id: 'BK-10246', place: 'Garden 301', detail: '1 night', amount: '12:15 PM', status: 'Pending', statusClass: 'pending' }
      ];
      this.rows = []; this.columns = []; return;
    }
    const datasets: Record<string, { columns: Column[]; rows: Row[] }> = {
      users: { columns: [{key:'name',label:'USER'},{key:'role',label:'ROLE'},{key:'email',label:'EMAIL'},{key:'created',label:'CREATED'},{key:'status',label:'STATUS'}], rows: [] },
      rooms: { columns: [{key:'name',label:'ROOM / TYPE'},{key:'floor',label:'FLOOR'},{key:'rate',label:'NIGHTLY RATE'},{key:'capacity',label:'CAPACITY'},{key:'status',label:'STATUS'}], rows: [
        {name:'Deluxe King · 101',sub:'RM-101',floor:'01',rate:'$95.00',capacity:'2 guests',status:'Available'},
        {name:'Garden Suite · 204',sub:'RM-204',floor:'02',rate:'$145.00',capacity:'3 guests',status:'Occupied'},
        {name:'Deluxe Twin · 108',sub:'RM-108',floor:'01',rate:'$105.00',capacity:'2 guests',status:'Available'},
        {name:'Luma Signature · 301',sub:'RM-301',floor:'03',rate:'$220.00',capacity:'4 guests',status:'Reserved'},
        {name:'Courtyard Suite · 207',sub:'RM-207',floor:'02',rate:'$165.00',capacity:'3 guests',status:'Maintenance'},
        {name:'Deluxe King · 112',sub:'RM-112',floor:'01',rate:'$95.00',capacity:'2 guests',status:'Occupied'}
      ]},
      bookings: { columns: [{key:'name',label:'GUEST / BOOKING'},{key:'room',label:'ROOM'},{key:'dates',label:'CHECK IN / OUT'},{key:'amount',label:'TOTAL'},{key:'status',label:'STATUS'}], rows: [
        {name:'Jamie Miller',sub:'BK-10248',room:'Suite 204',dates:'11 Dec — 13 Dec',amount:'$290.00',status:'Confirmed'},
        {name:'Sokha Lim',sub:'BK-10247',room:'Deluxe 108',dates:'11 Dec — 14 Dec',amount:'$315.00',status:'Checked in'},
        {name:'Daniel Park',sub:'BK-10246',room:'Garden 301',dates:'12 Dec — 13 Dec',amount:'$220.00',status:'Pending'},
        {name:'Mia Chen',sub:'BK-10245',room:'Deluxe 112',dates:'13 Dec — 16 Dec',amount:'$285.00',status:'Confirmed'},
        {name:'Sopheak Vann',sub:'BK-10244',room:'Courtyard 207',dates:'14 Dec — 16 Dec',amount:'$330.00',status:'Cancelled'}
      ]},
      'hotel-payments': { columns: [{key:'name',label:'GUEST / REFERENCE'},{key:'date',label:'DATE'},{key:'method',label:'METHOD'},{key:'amount',label:'AMOUNT'},{key:'status',label:'STATUS'}], rows: [
        {name:'Jamie Miller',sub:'PAY-88024',date:'11 Dec 2026',method:'Visa ···· 2048',amount:'$290.00',status:'Paid'},
        {name:'Sokha Lim',sub:'PAY-88023',date:'11 Dec 2026',method:'Cash',amount:'$150.00',status:'Paid'},
        {name:'Daniel Park',sub:'PAY-88022',date:'10 Dec 2026',method:'Bank transfer',amount:'$110.00',status:'Pending'},
        {name:'Mia Chen',sub:'PAY-88021',date:'10 Dec 2026',method:'Visa ···· 3301',amount:'$285.00',status:'Paid'}
      ]},
      orders: { columns: [{key:'name',label:'ORDER / CUSTOMER'},{key:'table',label:'TABLE / TYPE'},{key:'items',label:'ITEMS'},{key:'amount',label:'TOTAL'},{key:'status',label:'STATUS'}], rows: [
        {name:'Jamie Miller',sub:'ORD-0248',table:'Table 06',items:'Grilled salmon, 2 drinks',amount:'$42.50',status:'Preparing'},
        {name:'Sokha Lim',sub:'ORD-0247',table:'Takeaway',items:'Beef lok lak, iced tea',amount:'$28.00',status:'Ready'},
        {name:'Daniel Park',sub:'ORD-0246',table:'Room 205',items:'Pasta, salad, 2 drinks',amount:'$64.25',status:'In progress'},
        {name:'Mia Chen',sub:'ORD-0245',table:'Table 02',items:'Breakfast set',amount:'$18.00',status:'Completed'},
        {name:'Alex Morgan',sub:'ORD-0244',table:'Table 11',items:'Chef special, wine',amount:'$55.00',status:'Completed'}
      ]},
      tables: { columns: [{key:'name',label:'TABLE'},{key:'seats',label:'CAPACITY'},{key:'section',label:'SECTION'},{key:'server',label:'ASSIGNED TO'},{key:'status',label:'STATUS'}], rows: [
        {name:'Table 01',sub:'TB-001',seats:'2 seats',section:'Terrace',server:'Lina',status:'Available'},
        {name:'Table 02',sub:'TB-002',seats:'4 seats',section:'Main dining',server:'Jamie',status:'Occupied'},
        {name:'Table 03',sub:'TB-003',seats:'4 seats',section:'Main dining',server:'Sreyneang',status:'Reserved'},
        {name:'Table 04',sub:'TB-004',seats:'6 seats',section:'Garden',server:'Dara',status:'Occupied'},
        {name:'Table 05',sub:'TB-005',seats:'2 seats',section:'Terrace',server:'—',status:'Available'}
      ]},
      menu: { columns: [{key:'name',label:'MENU ITEM'},{key:'category',label:'CATEGORY'},{key:'price',label:'PRICE'},{key:'prep',label:'PREP TIME'},{key:'status',label:'STATUS'}], rows: [
        {name:'Charcoal grilled salmon',sub:'MN-001 · Signature dish',category:'Mains',price:'$18.00',prep:'18 min',status:'Active'},
        {name:'Beef lok lak',sub:'MN-002 · Guest favourite',category:'Mains',price:'$12.50',prep:'15 min',status:'Active'},
        {name:'Garden burrata salad',sub:'MN-003',category:'Starters',price:'$9.00',prep:'8 min',status:'Active'},
        {name:'Coconut panna cotta',sub:'MN-004',category:'Desserts',price:'$7.00',prep:'5 min',status:'Active'},
        {name:'Seasonal fruit bowl',sub:'MN-005',category:'Breakfast',price:'$6.00',prep:'5 min',status:'Inactive'}
      ]},
      inventory: { columns: [{key:'name',label:'INGREDIENT'},{key:'category',label:'CATEGORY'},{key:'stock',label:'ON HAND'},{key:'reorder',label:'REORDER LEVEL'},{key:'status',label:'STOCK STATUS'}], rows: [
        {name:'Fresh Atlantic salmon',sub:'ING-001',category:'Seafood',stock:'8.5 kg',reorder:'5 kg',status:'In stock'},
        {name:'Premium beef tenderloin',sub:'ING-002',category:'Meat',stock:'2.1 kg',reorder:'4 kg',status:'Low stock'},
        {name:'Organic garden lettuce',sub:'ING-003',category:'Produce',stock:'3.2 kg',reorder:'2 kg',status:'In stock'},
        {name:'House-made pasta',sub:'ING-004',category:'Dry goods',stock:'1.4 kg',reorder:'3 kg',status:'Low stock'},
        {name:'Extra virgin olive oil',sub:'ING-005',category:'Pantry',stock:'12 L',reorder:'4 L',status:'In stock'}
      ]},
      staff: { columns: [{key:'name',label:'TEAM MEMBER'},{key:'role',label:'ROLE'},{key:'shift',label:'SHIFT'},{key:'contact',label:'CONTACT'},{key:'status',label:'STATUS'}], rows: [
        {name:'Lina Sok',sub:'ST-001',role:'Restaurant manager',shift:'08:00 — 17:00',contact:'lina@lumahouse.com',status:'Active'},
        {name:'Dara Chan',sub:'ST-002',role:'Head chef',shift:'10:00 — 19:00',contact:'dara@lumahouse.com',status:'Active'},
        {name:'Jamie Miller',sub:'ST-003',role:'Waiter',shift:'12:00 — 21:00',contact:'jamie@lumahouse.com',status:'Active'},
        {name:'Sreyneang Kim',sub:'ST-004',role:'Cashier',shift:'09:00 — 18:00',contact:'srey@lumahouse.com',status:'On leave'}
      ]},
      'hotel-reports': { columns: [{key:'name',label:'REPORT'},{key:'period',label:'PERIOD'},{key:'updated',label:'LAST UPDATED'},{key:'owner',label:'OWNER'},{key:'status',label:'STATUS'}], rows: [
        {name:'Occupancy summary',sub:'Hotel performance',period:'This month',updated:'Today, 09:30 AM',owner:'Alex Morgan',status:'Ready'},
        {name:'Revenue by room type',sub:'Revenue analytics',period:'This month',updated:'Today, 09:20 AM',owner:'Alex Morgan',status:'Ready'},
        {name:'Guest arrivals & departures',sub:'Front desk',period:'This week',updated:'Yesterday',owner:'Reception',status:'Ready'}
      ]},
      'restaurant-reports': { columns: [{key:'name',label:'REPORT'},{key:'period',label:'PERIOD'},{key:'updated',label:'LAST UPDATED'},{key:'owner',label:'OWNER'},{key:'status',label:'STATUS'}], rows: [
        {name:'Daily sales summary',sub:'Sales performance',period:'Today',updated:'Today, 09:30 AM',owner:'Lina Sok',status:'Ready'},
        {name:'Menu item performance',sub:'Product analytics',period:'This month',updated:'Today, 09:20 AM',owner:'Lina Sok',status:'Ready'},
        {name:'Ingredient usage',sub:'Inventory',period:'This week',updated:'Yesterday',owner:'Dara Chan',status:'Ready'}
      ]},
      'hotel-settings': { columns: [{key:'name',label:'SETTING'},{key:'description',label:'DESCRIPTION'},{key:'value',label:'CURRENT VALUE'},{key:'status',label:'STATUS'}], rows: [
        {name:'Property details',sub:'Address, contact and timezone',description:'Business identity',value:'Luma House · Phnom Penh',status:'Active'},
        {name:'Room taxes',sub:'Tax rules for room bookings',description:'Tax configuration',value:'10% VAT',status:'Active'},
        {name:'Cancellation policy',sub:'Guest cancellation window',description:'Booking policy',value:'24 hours before arrival',status:'Active'}
      ]},
      'restaurant-settings': { columns: [{key:'name',label:'SETTING'},{key:'description',label:'DESCRIPTION'},{key:'value',label:'CURRENT VALUE'},{key:'status',label:'STATUS'}], rows: [
        {name:'Restaurant details',sub:'Contact and opening hours',description:'Business identity',value:'Luma Dining',status:'Active'},
        {name:'Service charge',sub:'Applied to dine-in bills',description:'Billing rules',value:'5%',status:'Active'},
        {name:'Kitchen ticket routing',sub:'Order preparation workflow',description:'Kitchen display',value:'Enabled',status:'Active'}
      ]}
    };
    const chosen = datasets[key] ?? datasets['rooms'];
    this.columns = chosen.columns;
    this.rows = chosen.rows.map(row => ({ ...row }));
    this.searchTerm = '';
    this.statusFilter = 'All';
    this.toast = '';

    if (key === 'bookings') {
      this.rows = [];
      this.api.get<any[]>('bookings').subscribe(list => this.rows = list.map(b => ({
        name: b.email, room: b.room, dates: `${b.checkIn} — ${b.checkOut}`, amount: '—', status: 'Pending'
      })));
    }

    if (key === 'users') this.loadUsers();
  }
}