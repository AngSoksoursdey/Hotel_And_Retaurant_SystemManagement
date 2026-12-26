import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ApiService } from '../core/api.service';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'luma-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, IconComponent],
  template: `
    <div class="login-page">
      <a class="login-brand" routerLink="/"><span class="brand-mark"><luma-icon name="leaf" size="23" /></span><span><b>LUMA HOUSE</b><small>STAY · DINE · UNWIND</small></span></a>
      <div class="login-layout">
        <section class="login-visual"><div class="visual-overlay"></div><div class="visual-content"><span class="visual-kicker">THE LUMA EXPERIENCE</span><h1>Every detail,<br><em>considered.</em></h1><p>A thoughtful stay begins long before you arrive.</p><div class="visual-bottom"><span>01 — WELCOME TO LUMA</span><span>PHNOM PENH · CAMBODIA</span></div></div></section>
        <section class="login-panel"><a class="back-home" routerLink="/"><luma-icon name="arrow" size="14" /> Back to Luma House</a><div class="form-wrap"><div class="form-kicker">YOUR SPACE AT LUMA</div><h2>Welcome <em>back.</em></h2><p class="form-intro">Sign in to continue to your Luma experience.</p>
          <form (ngSubmit)="submit()"><label for="email">EMAIL ADDRESS</label><div class="input-wrap"><luma-icon name="mail" size="17" /><input id="email" name="email" type="email" [(ngModel)]="email" placeholder="you@example.com" required autocomplete="username"></div><label for="password">PASSWORD</label><div class="input-wrap"><luma-icon name="shield" size="17" /><input id="password" name="password" [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password" placeholder="Enter your password" required autocomplete="current-password"><button type="button" class="show-password" (click)="showPassword = !showPassword">{{ showPassword ? 'Hide' : 'Show' }}</button></div><div class="form-meta"><label class="remember"><input type="checkbox" [(ngModel)]="remember" name="remember"> Keep me signed in</label><button type="button" class="forgot" (click)="message = 'Password recovery will be connected to the backend.'">Forgot password?</button></div><p class="form-message" *ngIf="message">{{ message }}</p><button class="button button-green submit-button" type="submit">Continue <luma-icon name="arrow" size="16" /></button></form>
          <div class="register-note">{{ isRegister ? 'Have an account?' : 'New to Luma?' }} <button type="button" (click)="isRegister = !isRegister; message = ''">{{ isRegister ? 'Sign in' : 'Create a guest account' }}</button></div>
        </div><div class="login-footer">© 2026 Luma House Hospitality <span>Privacy · Terms</span></div></section>
      </div>
    </div>
  `,
  styles: [`
    :host{display:block;min-height:100vh}.login-page{min-height:100vh;background:#f7f6f0;padding:0 42px 25px;color:#21372f}.login-brand{height:83px;display:flex;align-items:center;gap:11px;text-decoration:none;color:inherit;width:max-content}.brand-mark{width:40px;height:40px;border-radius:14px;background:#e3e9dd;color:#365b4c;display:grid;place-items:center}.login-brand b{display:block;font:800 13px Manrope;letter-spacing:.16em}.login-brand small{display:block;font-size:8px;letter-spacing:.2em;color:#89958b;margin-top:4px}.login-layout{max-width:1260px;min-height:calc(100vh - 110px);margin:0 auto;background:#fffdf8;display:grid;grid-template-columns:1fr 1fr;box-shadow:0 20px 70px rgba(32,52,41,.08)}.login-visual{position:relative;min-height:650px;background:url('https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=88') center/cover;color:white;display:flex;align-items:flex-end;padding:55px}.visual-overlay{position:absolute;inset:0;background:linear-gradient(0deg,rgba(14,37,28,.78),rgba(14,37,28,.05) 80%)}.visual-content{position:relative;z-index:1}.visual-kicker{font-size:9px;letter-spacing:.24em;color:#d2d7cb}.visual-content h1{font:500 clamp(52px,5vw,71px)/1.08 Manrope;letter-spacing:-.06em;margin:22px 0}.visual-content h1 em{font-family:Georgia,serif;color:#d1b78e;font-weight:400}.visual-content p{font-size:13px;color:#e1e6de}.visual-bottom{display:flex;justify-content:space-between;gap:20px;font-size:8px;letter-spacing:.18em;color:#d8e0d5;margin-top:130px}.login-panel{padding:32px 9% 20px;display:flex;flex-direction:column}.back-home{display:flex;align-items:center;gap:9px;flex-direction:row-reverse;justify-content:flex-end;width:max-content;text-decoration:none;color:#7c887d;font-size:10px;transform:none}.back-home luma-icon{transform:rotate(180deg)}.form-wrap{width:min(100%,400px);margin:auto}.form-kicker{font-size:8px;letter-spacing:.23em;color:#a58d68;font-weight:800}.form-wrap h2{font:500 42px Manrope;letter-spacing:-.06em;margin:12px 0 7px}.form-wrap h2 em{font:italic 400 42px Georgia;color:#a58d68}.form-intro{font-size:12px;color:#879187;margin:0 0 28px}.form-wrap form>label{display:block;font-size:8px;letter-spacing:.17em;color:#65746a;font-weight:800;margin:18px 0 8px}.input-wrap{height:46px;border:1px solid #e4e7df;border-radius:4px;display:flex;align-items:center;padding:0 13px;gap:11px;color:#9ca69b}.input-wrap:focus-within{border-color:#74917f;box-shadow:0 0 0 3px rgba(87,132,106,.1)}.input-wrap input{border:0;outline:0;flex:1;min-width:0;color:#263c31;background:transparent;font:11px 'DM Sans'}.input-wrap input::placeholder{color:#b4bcb4}.show-password{border:0;background:none;color:#66816f;font-size:9px;cursor:pointer}.form-meta{display:flex;align-items:center;justify-content:space-between;margin:16px 0 22px}.remember{display:flex;align-items:center;gap:7px;color:#7b877d;font-size:9px}.remember input{accent-color:#315d4d}.forgot,.register-note button{border:0;background:none;color:#527a65;font-size:9px;cursor:pointer}.submit-button{width:100%;border-radius:4px}.form-message{font-size:10px;color:#9b7650;margin:-8px 0 13px}.register-note{text-align:center;font-size:9px;color:#8a938a;margin-top:22px}.register-note button{font-weight:700}.login-footer{display:flex;justify-content:space-between;color:#a0a89f;font-size:8px;padding-top:18px}.login-footer span{word-spacing:12px}
    @media(max-width:800px){.login-page{padding:0 20px 20px}.login-layout{grid-template-columns:.82fr 1fr}.login-visual{padding:30px;min-height:620px}.visual-content h1{font-size:52px}.login-panel{padding:25px 7% 20px}}
    @media(max-width:600px){.login-page{padding:0 12px 16px}.login-brand{height:70px;margin-left:7px}.login-layout{display:block;min-height:0}.login-visual{min-height:210px;padding:23px;background-position:center 44%}.visual-content h1{font-size:36px;margin:10px 0}.visual-content p{font-size:10px;margin:0}.visual-kicker{font-size:7px}.visual-bottom{margin-top:25px;font-size:7px}.login-panel{padding:22px 22px 20px}.form-wrap{margin:32px auto}.form-wrap h2,.form-wrap h2 em{font-size:36px}.login-footer{font-size:7px}}
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  remember = true;
  showPassword = false;
  message = '';
  isRegister = false;

  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);

  submit(): void {
    const path = this.isRegister ? 'auth/register' : 'auth/login';
    this.api.post<{ token: string; email: string; name: string; role: string }>(path, { email: this.email, password: this.password }).subscribe({
     next: user => {
       this.auth.signInWithToken(user.token, user);
        void this.router.navigateByUrl('/app/hotel/rooms');
      },
      error: err => this.message = err.error?.message || 'Cannot reach the server.'
    });
  }
}