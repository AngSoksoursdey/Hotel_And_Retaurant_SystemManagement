import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { IconComponent } from '../shared/icon.component';
import { NotificationBellComponent } from '../shared/notification-bell.component';
interface NavItem { label: string; path: string; icon: string; }

@Component({
  selector: 'luma-portal-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, IconComponent, NotificationBellComponent],
  template: `
    <div class="workspace" [class.sidebar-collapsed]="collapsed" [class.mobile-open]="mobileOpen">
      <aside class="sidebar">
        <div class="sidebar-brand"><a routerLink="/app/hotel/rooms" class="brand-link"><span class="brand-symbol"><luma-icon name="leaf" size="20" /></span><span class="brand-name"><b>LUMA HOUSE</b><small>HOSPITALITY OS</small></span></a><button class="collapse-btn" type="button" (click)="collapsed = !collapsed" aria-label="Collapse sidebar"><luma-icon name="chevron" size="17" /></button></div>
        <div class="property-switch"><span class="property-avatar">L</span><span class="property-copy"><b>Luma House</b><small>Phnom Penh · Main property</small></span><luma-icon name="down" size="14" /></div>
        <div class="module-label">WORKSPACE</div>
        <div class="module-switcher"><button [class.active]="activeModule === 'hotel'" type="button" (click)="switchModule('hotel')"><luma-icon name="bed" size="16"/><span>Hotel</span></button><button [class.active]="activeModule === 'restaurant'" type="button" (click)="switchModule('restaurant')"><luma-icon name="utensils" size="16"/><span>Restaurant</span></button></div>
        <div class="module-label nav-label">{{ activeModule === 'hotel' ? 'HOTEL MANAGEMENT' : 'RESTAURANT MANAGEMENT' }}</div>
        <nav class="side-nav">
          <a *ngFor="let item of currentNav" [routerLink]="item.path" routerLinkActive="selected" [routerLinkActiveOptions]="{ exact: true }" (click)="mobileOpen = false"><luma-icon [name]="item.icon" size="18"/><span>{{ item.label }}</span><span class="nav-indicator"></span></a>
        </nav>
        <div class="sidebar-bottom"><div class="sidebar-profile"><div class="profile-avatar">{{ initials }}</div><div class="profile-meta"><b>{{ userName }}</b><small>{{ roleLabel }}</small></div><button type="button" (click)="signOut()" aria-label="Sign out"><luma-icon name="logout" size="17" /></button></div></div>
      </aside>
      <div class="sidebar-scrim" (click)="mobileOpen = false"></div>
      <section class="main-shell">
        <header class="topbar"><div class="topbar-left"><button class="mobile-menu" type="button" (click)="mobileOpen = !mobileOpen" aria-label="Open menu"><luma-icon name="menu" size="20" /></button><div class="breadcrumb"><span>Workspace</span><luma-icon name="chevron" size="13"/><b>{{ activeModule === 'hotel' ? 'Hotel' : 'Restaurant' }}</b><span class="breadcrumb-dot">·</span><span class="breadcrumb-current">{{ currentPage }}</span></div></div><div class="topbar-actions"><div class="date-chip"><luma-icon name="calendar" size="15"/> <span>{{ today }}</span></div><luma-notification-bell /><div class="topbar-divider"></div><button type="button" class="top-user" (click)="profileOpen = !profileOpen"><span class="profile-avatar small-avatar">{{ initials }}</span><span><b>{{ userName }}</b><small>{{ roleLabel }}</small></span><luma-icon name="down" size="13"/></button>
            <div class="popover profile-popover" *ngIf="profileOpen"><b>{{ userName }}</b><small>{{ email }}</small><button type="button" (click)="signOut()"><luma-icon name="logout" size="14"/> Sign out</button></div></div></header>
        <main class="workspace-content"><router-outlet /></main>
        <footer class="workspace-footer"><span>© 2026 Luma House Hospitality</span><span>Made for better stays & smoother service <b>✳</b></span></footer>
      </section>
    </div>
  `,
  styles: [`
    :host{display:block;min-height:100vh;background:#f5f6f2;color:#24372f}.workspace{min-height:100vh;display:flex;--sidebar-width:252px}.sidebar{width:var(--sidebar-width);background:#19352c;color:#e8eee8;display:flex;flex-direction:column;position:fixed;inset:0 auto 0 0;z-index:20;padding:20px 15px 14px;transition:width .25s;overflow:hidden}.sidebar-brand{display:flex;align-items:center;justify-content:space-between;padding:0 7px 21px;border-bottom:1px solid rgba(255,255,255,.09)}.brand-link{display:flex;align-items:center;gap:10px;text-decoration:none;color:inherit}.brand-symbol{width:36px;height:36px;border:1px solid rgba(211,226,210,.22);color:#c1d0b8;border-radius:12px;display:grid;place-items:center}.brand-name b{display:block;font:800 11px Manrope;letter-spacing:.16em}.brand-name small{display:block;color:#8ca498;font-size:9px;letter-spacing:.22em;margin-top:4px}.collapse-btn{border:0;background:transparent;color:#91a69b;cursor:pointer;display:grid;place-items:center;width:25px;height:25px}.property-switch{margin:17px 0 25px;background:#24463a;border:1px solid rgba(255,255,255,.08);padding:10px;border-radius:7px;display:flex;align-items:center;gap:9px}.property-avatar{width:30px;height:30px;border-radius:8px;background:#d4c19c;color:#3c4c3d;display:grid;place-items:center;font:700 13px Georgia}.property-copy{min-width:0;flex:1}.property-copy b,.property-copy small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.property-copy b{font-size:12px}.property-copy small{font-size:9px;color:#9bb0a2;margin-top:3px}.property-switch>luma-icon{color:#93a69a}.brand-name b{display:block;font:800 14px Manropeletter-spacing:.2em;color:#88a095;font-weight:800;padding:0 10px 10px}.module-switcher{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#112a22;padding:4px;border-radius:7px}.module-switcher button{height:42px;border:0;background:transparent;color:#9fb2a6;border-radius:5px;display:flex;align-items:center;justify-content:center;gap:7px;font:600 12px 'DM Sans';cursor:pointer}.module-switcher button.active{background:#e9eee6;color:#294a3b;box-shadow:0 2px 9px rgba(0,0,0,.13)}.nav-label{padding-top:27px}.side-nav{display:flex;flex-direction:column;gap:4px}.side-nav a{height:48px;display:flex;align-items:center;gap:13px;padding:0 12px;border-radius:5px;color:#b3c1b7;text-decoration:none;font-size:14px;transition:background .15s,color .15s;position:relative}.side-nav a:hover{background:rgba(255,255,255,.07);color:white}.side-nav a.selected{background:#2b5545;color:#fff}.side-nav a.selected:before{content:'';position:absolute;left:0;top:11px;bottom:11px;width:2px;background:#cbb38a;border-radius:2px}.side-nav a luma-icon{color:#a8b9ac}.nav-indicator{margin-left:auto}.sidebar-bottom{margin-top:auto}.help-card{padding:14px;background:#24483b;border:1px solid rgba(255,255,255,.07);border-radius:7px;margin-bottom:13px}.help-icon{width:28px;height:28px;background:#355e4d;color:#d5dfcd;border-radius:8px;display:grid;place-items:center;margin-bottom:10px}.help-card>b{font-size:12px}.help-card p{font-size:10px;line-height:1.55;color:#a9b9ae;margin:5px 0 10px}.help-card button{border:0;background:transparent;color:#d3c19b;padding:0;font-size:10px;font-weight:700;display:flex;align-items:center;gap:8px;cursor:pointer}.sidebar-profile{border-top:1px solid rgba(255,255,255,.1);padding:13px 2px 0;display:flex;align-items:center;gap:9px}.profile-avatar{width:31px;height:31px;border-radius:50%;display:grid;place-items:center;background:#d6c3a0;color:#334b3d;font-size:9px;font-weight:800;flex:none}.profile-meta{flex:1;min-width:0}.profile-meta b,.profile-meta small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.profile-meta b{font-size:12px}.profile-meta small{font-size:10px;color:#98aea0;margin-top:3px}.sidebar-profile button{border:0;background:transparent;color:#98aea0;cursor:pointer}.main-shell{margin-left:var(--sidebar-width);min-width:0;width:calc(100% - var(--sidebar-width));min-height:100vh;display:flex;flex-direction:column;transition:margin-left .25s,width .25s}.topbar{height:70px;background:#fff;border-bottom:1px solid #ecefe8;display:flex;align-items:center;justify-content:space-between;padding:0 33px;position:sticky;top:0;z-index:10}.topbar-left,.breadcrumb,.topbar-actions,.top-user{display:flex;align-items:center}.breadcrumb{gap:9px;font-size:9px;color:#a0aaa0}.breadcrumb luma-icon{color:#c1c8bf}.breadcrumb b{font-weight:600;color:#637268}.breadcrumb-current{color:#364c40}.breadcrumb-dot{color:#c8b596}.topbar-actions{gap:18px;position:relative}.date-chip{display:flex;align-items:center;gap:8px;color:#718075;font-size:9px;padding:8px 11px;background:#f7f8f5;border-radius:4px}.icon-button{border:0;background:transparent;color:#697b6d;display:grid;place-items:center;width:30px;height:30px;position:relative;cursor:pointer}.notification-button i{position:absolute;width:5px;height:5px;background:#c58e60;border:1px solid white;border-radius:50%;right:5px;top:5px}.topbar-divider{height:27px;width:1px;background:#edf0e9}.top-user{border:0;background:transparent;gap:9px;text-align:left;color:#32473a;cursor:pointer}.top-user>span:nth-child(2) b,.top-user>span:nth-child(2) small{display:block}.top-user b{font-size:9px}.top-user small{font-size:8px;color:#9ba59b;margin-top:3px}.small-avatar{width:30px;height:30px}.top-user>luma-icon{color:#9ca79e}.popover{position:absolute;right:0;top:44px;background:white;min-width:230px;padding:17px;border:1px solid #ebeee7;box-shadow:0 14px 30px rgba(27,50,38,.12);z-index:30;border-radius:6px}.popover b{font-size:10px}.popover p,.popover small{display:block;font-size:9px;color:#89958b;line-height:1.5;margin:6px 0 0}.profile-popover{min-width:190px}.profile-popover button{margin-top:13px;border:0;background:#f4f6f2;color:#4d6655;width:100%;padding:9px;display:flex;align-items:center;gap:8px;font-size:9px;cursor:pointer}.workspace-content{padding:31px 34px 45px;flex:1;min-width:0}.workspace-footer{height:45px;border-top:1px solid #e9ede6;display:flex;align-items:center;justify-content:space-between;padding:0 34px;color:#9ba59b;font-size:8px}.workspace-footer b{color:#ba9c70;font-size:12px;margin-left:3px}.mobile-menu{display:none;background:none;border:0;color:#4d6557}.sidebar-scrim{display:none}.sidebar-collapsed{--sidebar-width:76px}.sidebar-collapsed .sidebar{padding-left:12px;padding-right:12px}.sidebar-collapsed .brand-name,.sidebar-collapsed .property-copy,.sidebar-collapsed .property-switch>luma-icon,.sidebar-collapsed .module-label,.sidebar-collapsed .module-switcher button span,.sidebar-collapsed .side-nav a span:not(.nav-indicator),.sidebar-collapsed .help-card,.sidebar-collapsed .profile-meta,.sidebar-collapsed .sidebar-profile button{display:none}.sidebar-collapsed .sidebar-brand{justify-content:space-between}.sidebar-collapsed .collapse-btn{display:grid;transform:rotate(180deg)}.sidebar-collapsed .property-switch{justify-content:center;padding:8px 0}.sidebar-collapsed .module-switcher{grid-template-columns:1fr}.sidebar-collapsed .module-switcher button{font-size:0}.sidebar-collapsed .side-nav a{justify-content:center;padding:0}.sidebar-collapsed .sidebar-profile{justify-content:center}.sidebar-collapsed .main-shell{margin-left:var(--sidebar-width)}
    @media(max-width:900px){.workspace{--sidebar-width:220px}.topbar{padding:0 22px}.workspace-content{padding:26px 22px 40px}.workspace-footer{padding:0 22px}}
    @media(max-width:680px){.workspace{--sidebar-width:252px}.sidebar{transform:translateX(-100%);transition:transform .25s;width:252px}.mobile-open .sidebar{transform:translateX(0)}.sidebar-scrim{position:fixed;inset:0;background:rgba(10,25,18,.35);z-index:15;display:none}.mobile-open .sidebar-scrim{display:block}.main-shell{margin-left:0!important;width:100%!important}.topbar{height:60px;padding:0 15px}.mobile-menu{display:grid;place-items:center;margin-right:10px}.breadcrumb{gap:5px;font-size:8px}.breadcrumb>span:first-child,.breadcrumb-dot{display:none}.date-chip{display:none}.topbar-actions{gap:8px}.top-user>span:nth-child(2),.top-user>luma-icon,.topbar-divider{display:none}.top-user{padding:0}.workspace-content{padding:22px 15px 35px}.workspace-footer{padding:0 15px;height:40px;font-size:7px}.sidebar-collapsed .sidebar{transform:translateX(-100%)}.sidebar-collapsed.mobile-open .sidebar{transform:translateX(0)}}
  `]
})
export class PortalShellComponent {
  collapsed = false;
  mobileOpen = false;
  notificationsOpen = false;
  profileOpen = false;
  showHelp = false;
  activeModule: 'hotel' | 'restaurant' = 'hotel';
  currentPage = 'Dashboard';
  today = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
  readonly hotelNav: NavItem[] = [
    { label: 'Room Management', path: '/app/hotel/rooms', icon: 'bed' },
    { label: 'Payments', path: '/app/hotel/payments', icon: 'receipt' },
    { label: 'Reports', path: '/app/hotel/reports', icon: 'chart' },
    { label: 'User list', path: '/app/hotel/settings', icon: 'users' },
  ];
  readonly restaurantNav: NavItem[] = [
    { label: 'Order Food', path: '/app/restaurant/orders', icon: 'receipt' },
    { label: 'Payment', path: '/app/restaurant/tables', icon: 'wallet' },
    { label: 'Report', path: '/app/restaurant/menu', icon: 'utensils' },
  ];

  constructor(private auth: AuthService, private router: Router) {
    this.syncRoute();
    this.router.events.subscribe(() => this.syncRoute());
  }

 get currentNav(): NavItem[] {
   const nav = this.activeModule === 'hotel' ? this.hotelNav : this.restaurantNav;
   return this.auth.isManager() ? nav : nav.filter(item => item.path !== '/app/hotel/settings');
 }
  get userName(): string { return this.auth.user()?.name ?? 'Alex Morgan'; }
  get email(): string { return this.auth.user()?.email ?? ''; }
  get roleLabel(): string { return this.auth.user()?.role ?? ''; }
  get initials(): string { return this.userName.split(' ').map(part => part.charAt(0)).slice(0, 2).join('').toUpperCase(); }

 switchModule(module: 'hotel' | 'restaurant'): void {
    this.activeModule = module;
    const home = module === 'hotel' ? '/app/hotel/rooms' : '/app/restaurant/orders';
    void this.router.navigateByUrl(home);
    this.mobileOpen = false;
  }
  signOut(): void { this.auth.signOut(); void this.router.navigateByUrl('/'); }

  private syncRoute(): void {
    const url = this.router.url;
    this.activeModule = url.includes('/restaurant/') ? 'restaurant' : 'hotel';
    const match = [...this.hotelNav, ...this.restaurantNav].find(item => url.split('?')[0] === item.path);
    this.currentPage = match?.label ?? 'Overview';
  }
}
