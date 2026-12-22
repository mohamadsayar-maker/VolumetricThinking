/* Volumetric Thinking: analytics-only, opt-in Google Analytics 4. */
(function () {
  'use strict';
  const id = 'G-YVSXYWR18C';
  const key = 'vt-analytics-consent-v1';
  const disabled = 'ga-disable-' + id;
  let choice = null, loaded = false;
  try { choice = localStorage.getItem(key); } catch (_) {}
  window[disabled] = choice !== 'granted';

  function enable() {
    window[disabled] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', {analytics_storage: 'granted'});
    window.gtag('js', new Date());
    window.gtag('config', id, {
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }

  function removeAnalyticsCookies() {
    const domains = ['', location.hostname, '.' + location.hostname, 'volthinking.com', '.volthinking.com'];
    document.cookie.split(';').map(c => c.trim().split('=')[0])
      .filter(name => /^_ga(?:_|$)/.test(name)).forEach(name => {
        domains.forEach(domain => {
          document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax' + (domain ? '; Domain=' + domain : '');
        });
      });
  }

  const style = document.createElement('style');
  style.textContent = `
    .vt-analytics {position:fixed;bottom:max(18px,env(safe-area-inset-bottom));left:18px;z-index:70;width:min(350px,calc(100% - 36px));padding:16px 18px;background:var(--paper,#f4f2ee);color:var(--ink,#141414);border:1px solid var(--line,rgba(20,20,20,.2));box-shadow:0 8px 30px rgba(0,0,0,.12);font:400 13px/1.5 var(--sans,system-ui,sans-serif)}
    .vt-analytics[hidden]{display:none}
    .vt-analytics p{margin:0 0 8px;font:inherit}
    .vt-analytics strong{font-weight:600;font-size:14px}
    .vt-analytics a{color:inherit;text-decoration:underline;text-underline-offset:2px}
    .vt-analytics-actions{display:flex;gap:8px;margin-top:12px}
    .vt-analytics-actions button{flex:1;min-height:40px;padding:8px 10px;border:1px solid var(--ink,#141414);background:transparent;color:inherit;font:inherit;cursor:pointer}
    .vt-analytics-actions button:hover{background:var(--line,rgba(20,20,20,.08))}
    .vt-analytics button:focus-visible,.vt-analytics a:focus-visible,[data-analytics-settings]:focus-visible{outline:2px solid currentColor;outline-offset:3px}
    [data-analytics-settings]{appearance:none;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:0}
    @media(max-width:480px){.vt-analytics{left:12px;bottom:max(12px,env(safe-area-inset-bottom));width:calc(100% - 24px)}}
  `;
  document.head.append(style);
  const panel = document.createElement('section');
  panel.className = 'vt-analytics';
  panel.setAttribute('aria-label', 'Analytics preferences');
  panel.hidden = choice === 'granted' || choice === 'denied';
  panel.innerHTML = '<p><strong>Website analytics</strong></p><p>With your permission, Google Analytics uses cookies to measure visits and bookstore clicks. No advertising tracking. <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a>.</p><div class="vt-analytics-actions"><button type="button" data-choice="denied">Decline</button><button type="button" data-choice="granted">Accept</button></div>';
  document.body.append(panel);
  let settingsOpener = null;
  document.querySelectorAll('[data-analytics-settings]').forEach(button => {
    button.addEventListener('click', () => {
      settingsOpener = button;
      panel.hidden = false;
      panel.querySelector('button').focus();
    });
  });
  panel.querySelectorAll('[data-choice]').forEach(button => {
    button.addEventListener('click', () => {
      const next = button.dataset.choice;
      choice = next;
      try { localStorage.setItem(key, next); } catch (_) {}
      panel.hidden = true;
      if (next === 'granted') enable();
      else {
        window[disabled] = true;
        if (loaded) {
          // Stop the loaded tag, clear its cookies, then reload with the tag blocked.
          removeAnalyticsCookies();
          location.reload();
          return;
        }
      }
      if (settingsOpener) settingsOpener.focus();
    });
  });
  if (choice === 'granted') enable();

  // Track only explicit actions on the site, not completed external purchases.
  document.addEventListener('click', event => {
    if (choice !== 'granted' || typeof window.gtag !== 'function') return;
    const link = event.target.closest?.('a');
    if (!link) return;
    if (link.getAttribute('href') === 'https://tally.so/r/ob1Gd5') {
      window.gtag('event', 'print_waitlist_click', {surface: link.closest('dialog') ? 'modal' : location.pathname.startsWith('/buy') ? 'buy-page' : 'homepage'});
    }
  });
})();
