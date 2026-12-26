import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'luma-home',
  standalone: true,
  imports: [RouterLink, FormsModule, IconComponent],
  template: `
    <div class="public-site">
      <header class="public-nav wrap">
        <a class="brand-lockup" routerLink="/" aria-label="Luma House home">
          <span class="brand-mark"><luma-icon name="leaf" size="23" /></span>
          <span><b>LUMA HOUSE</b><small>STAY · DINE · UNWIND</small></span>
        </a>
        <nav class="public-links">
          <a href="#stay">Stay</a><a href="#dining">Dining</a><a href="#experience">Experience</a>
        </nav>
        <div class="nav-actions">
          <a class="text-link staff-link" routerLink="/login?type=staff">Staff portal</a>
          <a class="button button-dark button-small" routerLink="/login" [queryParams]="{type: 'guest'}">Sign in <luma-icon name="arrow" size="15" /></a>
        </div>
      </header>

      <main>
        <section class="hero wrap">
          <div class="hero-copy">
            <div class="eyebrow"><span class="eyebrow-line"></span> A MORE THOUGHTFUL KIND OF HOSPITALITY</div>
            <h1>Stay a little<br><em>longer.</em> Feel a little<br>more at home.</h1>
            <p class="hero-description">A considered hideaway for slow mornings, memorable meals and moments worth keeping.</p>
            <div class="hero-actions">
              <a class="button button-green" routerLink="/login" [queryParams]="{type: 'guest'}">Explore your stay <luma-icon name="arrow" size="16" /></a>
              <a class="button button-quiet" href="#experience"><span class="play-dot"><luma-icon name="arrow" size="12" /></span> Discover Luma</a>
            </div>
            <div class="hero-note"><span class="avatar-stack"><i>J</i><i>M</i><i>A</i></span><span><b>Thoughtfully hosted</b><small>by people who care about the details</small></span></div>
          </div>
          <div class="hero-art">
            <div class="hero-photo" role="img" aria-label="Calm boutique hotel pool surrounded by tropical greenery"></div>
            <div class="photo-tag"><span class="tag-icon"><luma-icon name="sun" size="17" /></span><span><b>Your slower place</b><small>Somewhere to settle in</small></span></div>
            <div class="hero-index">01 <span></span> 03</div>
          </div>
          <div class="hero-side-note">A PLACE TO PAUSE · PHNOM PENH</div>
        </section>

        <section class="booking-strip wrap" id="stay">
          <div class="booking-title"><small>PLAN YOUR VISIT</small><b>Make room for a good stay.</b></div>
          <div class="booking-field"><label for="ci">CHECK IN</label><input id="ci" type="date" [min]="today" [(ngModel)]="checkIn"></div>
          <div class="booking-field"><label for="co">CHECK OUT</label><input id="co" type="date" [min]="checkIn || today" [(ngModel)]="checkOut"></div>
          <div class="booking-field"><label for="gs">GUESTS</label><select id="gs" [(ngModel)]="guests"><option [ngValue]="1">1 guest</option><option [ngValue]="2">2 guests</option><option [ngValue]="3">3 guests</option><option [ngValue]="4">4 guests</option><option [ngValue]="5">5 guests</option><option [ngValue]="6">6 guests</option></select></div>
          <button class="button button-gold" type="button" (click)="findRoom()">Find a room <luma-icon name="arrow" size="15" /></button>
        </section>

        <section class="intro-section wrap" id="experience">
          <div class="section-kicker">THE LUMA WAY</div>
          <div class="intro-grid"><h2>Good things happen<br>when you <em>slow down.</em></h2><div class="intro-text"><p>We believe hospitality is more than a beautiful room or a well-made plate. It is the feeling of being expected, remembered and genuinely looked after.</p><a class="underlined-link" routerLink="/login" [queryParams]="{type: 'guest'}">Get to know us <luma-icon name="arrow" size="14" /></a></div></div>
          <div class="feature-photos">
            <article class="feature-photo feature-room"><div><small>01 / REST WELL</small><b>Spaces to<br>exhale.</b></div></article>
            <article class="feature-photo feature-dining" id="dining"><div><small>02 / EAT WELL</small><b>Made for<br>the moment.</b></div></article>
            <article class="feature-photo feature-lounge"><div><small>03 / FEEL WELL</small><b>Little things,<br>beautifully done.</b></div></article>
          </div>
        </section>

        <section class="dining-section">
          <div class="wrap dining-inner">
            <div><div class="section-kicker light-kicker">AT THE TABLE</div><h2>A seat at the table.<br><em>A reason to stay.</em></h2><p>Seasonal plates, generous pours and the kind of atmosphere that makes one more hour feel like a very good idea.</p><a class="button button-outline-light" routerLink="/login" [queryParams]="{type: 'guest'}">Explore dining <luma-icon name="arrow" size="15" /></a></div>
            <div class="dining-photo" role="img" aria-label="Elegant restaurant table with beautifully plated food"></div>
          </div>
        </section>

        <section class="quote-section wrap"><div class="quote-mark">“</div><blockquote>“The best stays are not measured in nights, but in how you feel when you leave.”</blockquote><span>THE LUMA HOUSE PHILOSOPHY</span></section>
      </main>

      <footer class="public-footer"><div class="wrap footer-main"><a class="brand-lockup" routerLink="/"><span class="brand-mark"><luma-icon name="leaf" size="23" /></span><span><b>LUMA HOUSE</b><small>STAY · DINE · UNWIND</small></span></a><p>A thoughtful place to stay, gather<br>and feel a little more at home.</p><div class="footer-links"><a href="#stay">Stay</a><a href="#dining">Dining</a><a routerLink="/login?type=staff">Team access</a></div></div><div class="wrap footer-bottom"><span>© 2026 Luma House Hospitality</span><span>Made for good moments.</span></div></footer>
    </div>
  `,
  styles: [`
    :host{display:block}.public-site{background:#f6f5ef;color:#1d302b;overflow:hidden}.wrap{width:min(1220px,calc(100% - 64px));margin:0 auto}.public-nav{height:92px;display:flex;align-items:center;justify-content:space-between}.brand-lockup{display:flex;gap:11px;align-items:center;color:inherit;text-decoration:none}.brand-mark{width:42px;height:42px;border-radius:15px;background:#e3e9dd;color:#365b4c;display:grid;place-items:center}.brand-lockup b{display:block;font:800 13px Manrope,sans-serif;letter-spacing:.16em}.brand-lockup small{display:block;margin-top:4px;color:#87918a;font-size:8px;letter-spacing:.2em}.public-links{display:flex;gap:42px}.public-links a,.text-link{font-size:12px;color:#53605a;text-decoration:none}.public-links a:hover,.text-link:hover{color:#1d5846}.nav-actions{display:flex;align-items:center;gap:24px}.button{display:inline-flex;align-items:center;justify-content:center;gap:12px;text-decoration:none;border:0;border-radius:5px;font-size:12px;font-weight:700;letter-spacing:.01em;padding:15px 20px;cursor:pointer;transition:transform .2s,background .2s}.button:hover{transform:translateY(-2px)}.button-small{padding:12px 16px}.button-dark{background:#203a31;color:white}.button-green{background:#315d4d;color:#fff}.button-gold{background:#c4a779;color:#203329}.button-quiet{background:transparent;color:#3a4b43;padding-left:3px}.play-dot{width:26px;height:26px;border:1px solid #c9cec6;border-radius:50%;display:grid;place-items:center;transform:rotate(0deg)}.hero{min-height:570px;display:grid;grid-template-columns:.93fr 1.07fr;align-items:center;position:relative;padding-top:26px;padding-bottom:60px}.hero-copy{padding:30px 0 0 4.5%}.eyebrow,.section-kicker{font-size:9px;letter-spacing:.24em;font-weight:800;color:#76877c;display:flex;align-items:center;gap:11px}.eyebrow-line{width:28px;height:1px;background:#b9a17e}.hero h1{font:500 clamp(48px,5.5vw,75px)/1.1 Manrope,sans-serif;letter-spacing:-.065em;margin:25px 0 20px;color:#1d302b}.hero h1 em,.intro-grid h2 em,.dining-inner h2 em{font-family:Georgia,serif;font-weight:400;color:#9b8866}.hero-description{font-size:14px;line-height:1.9;max-width:385px;color:#6d7770}.hero-actions{display:flex;align-items:center;gap:20px;margin-top:29px}.hero-note{margin-top:60px;display:flex;align-items:center;gap:14px}.avatar-stack{display:flex;padding-left:4px}.avatar-stack i{font-style:normal;width:27px;height:27px;border-radius:50%;border:2px solid #f6f5ef;margin-left:-5px;display:grid;place-items:center;font-size:9px;background:#d9c6ac;color:#425447}.avatar-stack i:nth-child(2){background:#b9c6b6}.avatar-stack i:nth-child(3){background:#d4b5a5}.hero-note b,.hero-note small{display:block}.hero-note b{font-size:10px}.hero-note small{color:#929a92;font-size:9px;margin-top:3px}.hero-art{height:495px;position:relative;padding:0 5% 0 4%}.hero-photo{height:100%;width:100%;border-radius:180px 180px 6px 6px;background:linear-gradient(180deg,rgba(19,40,31,.02),rgba(19,40,31,.12)),url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=88') center/cover;box-shadow:0 20px 50px rgba(45,60,46,.13)}.photo-tag{position:absolute;bottom:35px;left:-10px;background:#fffdf8;padding:15px 19px;display:flex;gap:12px;align-items:center;box-shadow:0 12px 28px rgba(30,46,38,.1)}.tag-icon{width:34px;height:34px;background:#edf1e9;color:#6d836b;display:grid;place-items:center;border-radius:50%}.photo-tag b,.photo-tag small{display:block}.photo-tag b{font-size:11px}.photo-tag small{font-size:9px;color:#92988f;margin-top:4px}.hero-index{position:absolute;bottom:-9px;right:7%;font:600 10px Manrope;letter-spacing:.2em;color:#7e887f}.hero-index span{display:inline-block;width:34px;height:1px;background:#b9a17e;vertical-align:middle;margin:0 8px}.hero-side-note{position:absolute;right:-42px;top:49%;writing-mode:vertical-rl;font-size:8px;letter-spacing:.25em;color:#9ca39b}.booking-strip{background:#fffdf8;box-shadow:0 18px 42px rgba(40,52,42,.07);display:grid;grid-template-columns:1.4fr 1fr 1fr .9fr auto;align-items:center;padding:22px 25px;gap:25px;position:relative;z-index:2;margin-top:-20px}.booking-title small,.booking-field label{display:block;color:#929a90;letter-spacing:.18em;font-size:8px;font-weight:800}.booking-title b{display:block;font:600 14px Manrope;margin-top:7px}.booking-field{border-left:1px solid #ecebe4;padding-left:23px}.booking-field span{display:flex;align-items:center;justify-content:space-between;color:#35473e;font-size:10px;margin-top:9px}.booking-field luma-icon{color:#9da79c}.booking-field input,.booking-field select{border:0;outline:0;background:transparent;font:13px 'DM Sans';color:#35473e;margin-top:9px;width:100%}.booking-strip .button{white-space:nowrap}.intro-section{padding-top:118px;padding-bottom:105px}.intro-grid{display:grid;grid-template-columns:1.1fr .9fr;align-items:end;margin-top:25px}.intro-grid h2,.dining-inner h2{font:500 clamp(37px,4vw,53px)/1.17 Manrope;letter-spacing:-.055em;margin:0}.intro-text{max-width:420px;padding-bottom:4px}.intro-text p,.dining-inner p{font-size:13px;line-height:1.9;color:#727c73;margin:0 0 20px}.underlined-link{font-weight:700;color:#345a49;font-size:11px;text-decoration:none;border-bottom:1px solid #aeb8ac;padding-bottom:7px;display:inline-flex;gap:15px;align-items:center}.feature-photos{display:grid;grid-template-columns:1.08fr .88fr 1fr;gap:18px;margin-top:55px}.feature-photo{height:330px;background-position:center;background-size:cover;position:relative;display:flex;align-items:flex-end;padding:24px;color:white;overflow:hidden}.feature-photo:before{content:'';position:absolute;inset:0;background:linear-gradient(0deg,rgba(13,32,25,.74),transparent 60%)}.feature-photo div{position:relative}.feature-photo small{display:block;font-size:8px;letter-spacing:.2em;opacity:.8;margin-bottom:12px}.feature-photo b{display:block;font:500 24px/1.2 Manrope;letter-spacing:-.04em}.feature-room{background-image:url('https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=85')}.feature-dining{margin-top:40px;background-image:url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=85')}.feature-lounge{background-image:url('https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=85')}.dining-section{background:#1b342c;color:white;padding:95px 0}.dining-inner{display:grid;grid-template-columns:.8fr 1.2fr;gap:9%;align-items:center}.light-kicker{color:#aebbb0}.dining-inner h2{margin:23px 0}.dining-inner h2 em{color:#c5a77c}.dining-inner p{color:#bac4bb;max-width:340px;margin-bottom:27px}.button-outline-light{border:1px solid #758a7c;color:white;background:transparent}.dining-photo{height:430px;border-radius:3px 150px 3px 3px;background:url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=85') center/cover}.quote-section{padding:100px 0;text-align:center;max-width:800px}.quote-mark{font:100px Georgia;color:#c1a77e;height:70px}.quote-section blockquote{font:500 clamp(26px,3vw,39px)/1.35 Georgia,serif;color:#2c4036;margin:10px 0 26px}.quote-section span{font-size:8px;letter-spacing:.25em;color:#89948a}.public-footer{background:#e9ece5;padding:55px 0 18px}.footer-main{display:flex;align-items:flex-start;justify-content:space-between;padding-bottom:55px}.footer-main p{font-size:11px;line-height:1.8;color:#7e897f;margin:0}.footer-links{display:flex;gap:25px}.footer-links a{font-size:10px;color:#536159;text-decoration:none}.footer-bottom{border-top:1px solid #d7ddd4;padding-top:17px;display:flex;justify-content:space-between;color:#8b968c;font-size:9px}
    @media(max-width:900px){.wrap{width:min(100% - 40px,720px)}.public-links{gap:20px}.hero{grid-template-columns:1fr 1fr;min-height:500px}.hero-copy{padding-left:0}.hero-art{height:410px;padding-right:0}.hero h1{font-size:clamp(42px,6vw,58px)}.booking-strip{grid-template-columns:1fr 1fr 1fr;gap:18px}.booking-title{grid-column:1/-1}.booking-field:first-of-type{border-left:0;padding-left:0}.booking-strip .button{grid-column:1/-1}.feature-photo{height:270px}.dining-photo{height:360px}}
    @media(max-width:640px){.wrap{width:calc(100% - 36px)}.public-nav{height:72px}.public-links{display:none}.staff-link{display:none}.brand-mark{width:36px;height:36px}.hero{display:flex;flex-direction:column;align-items:stretch;padding-top:35px;padding-bottom:50px}.hero-copy{padding:0}.hero h1{font-size:51px;margin:20px 0 15px}.hero-description{font-size:13px}.hero-actions{gap:13px;flex-wrap:wrap}.hero-note{margin-top:30px}.hero-art{height:340px;margin-top:35px;padding:0 0 0 25px}.hero-photo{border-radius:140px 140px 5px 5px}.photo-tag{left:0;bottom:18px}.hero-side-note{right:-11px;top:36%;font-size:7px}.hero-index{right:0;bottom:-18px}.booking-strip{margin-top:0;padding:20px;grid-template-columns:1fr 1fr;gap:17px}.booking-title{grid-column:1/-1}.booking-field{padding-left:12px}.booking-field:first-of-type{border-left:0;padding-left:0}.booking-field span{font-size:9px}.booking-strip .button{grid-column:1/-1}.intro-section{padding:75px 0}.intro-grid{grid-template-columns:1fr;gap:22px}.intro-grid h2,.dining-inner h2{font-size:41px}.intro-text p{font-size:12px}.feature-photos{grid-template-columns:1fr 1fr;gap:12px;margin-top:35px}.feature-photo{height:230px;padding:17px}.feature-photo b{font-size:20px}.feature-lounge{display:none}.feature-dining{margin-top:30px}.dining-section{padding:70px 0}.dining-inner{grid-template-columns:1fr;gap:32px}.dining-photo{height:300px;border-radius:3px 100px 3px 3px}.quote-section{padding:75px 0}.quote-section blockquote{font-size:27px}.footer-main{gap:25px;flex-wrap:wrap}.footer-main p{order:3;width:100%}.footer-links{gap:16px}.footer-bottom{font-size:8px}}
  `]
})
export class HomeComponent {
  today = new Date().toISOString().slice(0, 10);
  checkIn = '';
  checkOut = '';
  guests = 2;

  constructor(private router: Router) {}

  findRoom(): void {
    void this.router.navigate(['/booking'], {
      queryParams: { checkIn: this.checkIn || null, checkOut: this.checkOut || null, guests: this.guests }
    });
  }
}