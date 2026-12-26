import { Routes, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './core/auth.service';
import { HomeComponent } from './pages/home.component';
import { LoginComponent } from './pages/login.component';
import { CustomerComponent } from './pages/customer.component';
import { PortalShellComponent } from './layouts/portal-shell.component';
import { WorkspacePageComponent } from './pages/workspace-page.component';
import { RoomManagementComponent } from './pages/room-management.component';
import { BookingRequestComponent } from './pages/booking-request.component';
import { PaymentsComponent } from './pages/payments.component';
import { ReportsComponent } from './pages/reports.component';
import { OrderFoodComponent } from './pages/order-food.component';
import { RestaurantPaymentsComponent } from './pages/restaurant-payments.component';
import { RestaurantReportsComponent } from './pages/restaurant-reports.component';


const staffGuard = () => inject(AuthService).isStaff() ? true : inject(Router).createUrlTree(['/login'], { queryParams: { type: 'staff' } });
const guestGuard = () => inject(AuthService).isGuest() ? true : inject(Router).createUrlTree(['/login'], { queryParams: { type: 'guest' } });
const managerGuard = () => inject(AuthService).isManager() ? true : inject(Router).createUrlTree(['/app/hotel/rooms']);
const page = (key: string, title: string, subtitle: string, eyebrow: string, action: string) => ({
  key, title, subtitle, eyebrow, action
});

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'customer', component: CustomerComponent, canActivate: [guestGuard] },
  { path: 'booking', component: BookingRequestComponent },

  {
    path: 'app', component: PortalShellComponent, canActivate: [staffGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'hotel/rooms' },
      { path: 'hotel/rooms', component: RoomManagementComponent },
      { path: 'hotel/payments', component: PaymentsComponent },
      { path: 'hotel/reports', component: ReportsComponent },
      { path: 'hotel/settings', component: WorkspacePageComponent, canActivate: [managerGuard], data: page('users', 'User list', 'Manage who can access your workspace.', 'USER MANAGEMENT', 'Add user') },
      { path: 'restaurant/orders', component: OrderFoodComponent },
      { path: 'restaurant/tables', component: RestaurantPaymentsComponent },
      { path: 'restaurant/menu', component: RestaurantReportsComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];