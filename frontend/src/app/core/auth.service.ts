import { Injectable, signal } from '@angular/core';

export type AccountType = 'staff' | 'guest';
export interface AppUser {
  name: string;
  email: string;
  type: AccountType;
  role: string;
}

const STORAGE_KEY = 'luma-demo-session';
const TOKEN_KEY = 'luma-token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<AppUser | null>(this.readSession());

  signIn(email: string, type: AccountType): void {
    const cleanEmail = email.trim();
    const namePart = cleanEmail.split('@')[0] || (type === 'staff' ? 'Alex Morgan' : 'Guest');
    const name = namePart
      .split(/[._-]/)
      .filter(Boolean)
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ') || 'Alex Morgan';
    const nextUser: AppUser = {
      name: type === 'staff' ? (name.toLowerCase().includes('admin') ? 'Alex Morgan' : name) : name,
      email: cleanEmail,
      type,
      role: type === 'staff' ? 'General Manager' : 'Guest'
    };
    this.user.set(nextUser);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser)); } catch { /* Storage may be disabled. */ }
  }

  // Used after a real login against the backend
  signInWithToken(token: string, user: { email: string; name: string; role: string }): void {
    const nextUser: AppUser = {
      name: user.name,
      email: user.email,
      type: 'staff',
      role: user.role === 'manager' ? 'Manager' : 'Staff'
    };
    this.user.set(nextUser);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      localStorage.setItem(TOKEN_KEY, token);
    } catch { /* Storage may be disabled. */ }
  }

  token(): string | null {
    try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
  }

  signOut(): void {
    this.user.set(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_KEY);
    } catch { /* Storage may be disabled. */ }
  }

  isStaff(): boolean { return this.user()?.type === 'staff'; }
  isManager(): boolean { return this.user()?.role === 'Manager'; }
  isGuest(): boolean { return this.user()?.type === 'guest'; }

  private readSession(): AppUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AppUser;
      return parsed && (parsed.type === 'staff' || parsed.type === 'guest') ? parsed : null;
    } catch { return null; }
  }
}