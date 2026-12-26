# Luma House — Hotel & Restaurant Management Platform

A modern, responsive Angular frontend prototype for an integrated hotel and restaurant management system.

## Project scope

- `frontend/` — Angular 21 frontend with responsive public pages, guest portal, staff portal, Hotel and Restaurant workspaces, reusable UI components, and local demo interactions.
- `backend/` — intentionally reserved for the backend teammate (Express + JavaScript).
- `database/` — intentionally reserved for the database teammate (recommended: PostgreSQL).

The backend and database folders are deliberately not implemented.

## Run the frontend

Requirements: Node.js 20.19+, 22.12+ (22.x), or 24+ and npm. Angular 21 supports these Node.js lines; Node 22.16 is compatible.

```bash
cd frontend
npm install
npm start
```

Open the local address printed by Angular CLI (normally `http://localhost:4200`).

Build for production:

```bash
npm run build
```

## Demo navigation

- Public website: `/`
- Guest sign-in: `/login?type=guest`
- Staff sign-in: `/login?type=staff`
- Guest account: `/customer`
- Staff workspace: `/app/hotel/dashboard`

The login screen is prototype-only. Use any valid email address and any non-empty password. Example staff login: `alex.morgan@lumahouse.com` / `welcome123`.

The prototype stores a minimal demo session in browser local storage. It does not provide production authentication, authorization, payment processing, persistence, or secure account management. Those must be implemented by the backend team.

## Frontend features included

### Public / guest experience
- Hospitality landing page with Stay, Dining, and Experience sections.
- Guest and staff sign-in modes.
- Guest account dashboard with placeholder reservations, dining activity, and order history.
- A shared `ApiService` foundation and configurable API base URL in `frontend/src/environments/environment.ts` for the future Express integration.

### Staff experience
- Responsive admin workspace with collapsible desktop sidebar and mobile drawer.
- Hotel / Restaurant module switcher without logging in again.
- Hotel pages: Dashboard, Rooms & Suites, Reservations, Payments & Folios, Reports, Settings.
- Restaurant pages: Dashboard, Orders, Tables & Floor, Report, Inventory, Team & Shifts, Reports, Settings.
- KPI cards, charts, status indicators, sample records, search, status filter, and export-preview action.
- Demo create-record modal and toast feedback.

## Suggested backend integration contract

The frontend should call a shared REST API using JSON over HTTPS. Suggested base path: `/api`.

| Area | Suggested endpoints |
|---|---|
| Authentication | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Users / access | `GET /api/users`, `GET /api/roles`, `GET /api/permissions` |
| Hotel | `GET/POST /api/hotel/rooms`, `GET/POST /api/hotel/bookings`, `PATCH /api/hotel/bookings/:id/check-in`, `PATCH /api/hotel/bookings/:id/check-out` |
| Restaurant | `GET/POST /api/restaurant/menu`, `GET/POST /api/restaurant/orders`, `GET/POST /api/restaurant/tables`, `GET/POST /api/restaurant/inventory` |
| Shared billing | `GET/POST /api/payments`, `GET/POST /api/hotel/folios`, `POST /api/hotel/folios/:id/charges` |
| Reports | `GET /api/reports/hotel`, `GET /api/reports/restaurant` |

Before integration, agree on common field names, ID formats, timestamps (ISO 8601), currency representation, pagination, validation errors, and authentication strategy. The backend must enforce authorization; hiding a navigation item in Angular is not a security boundary.

## Recommended integration rules

1. Keep one shared customer identity across hotel and restaurant.
2. Use one payment / transaction ledger and allocate payments to invoices or guest folios.
3. A room-charge restaurant order must link to an active guest folio, not just a room number typed by a user.
4. Prevent overlapping confirmed bookings for the same room at database level.
5. Record stock changes as inventory movements and deduct ingredients from recipes when an order reaches the chosen fulfilment state.
6. Use role-based access control in Express for every protected endpoint.
7. Store payment provider references and transaction metadata; never store raw card numbers or CVVs.

## Notes

- All records, charts, and KPIs are sample UI data.
- Some images and Google Fonts load from external URLs, so an internet connection is needed to see those assets.
- The UI uses USD sample values. Currency, property timezone, taxes, and locale should become backend-driven settings.
