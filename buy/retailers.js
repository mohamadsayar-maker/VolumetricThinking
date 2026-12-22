/* Store destinations are controlled here. No preferred store or identity is saved. */
(function () {
  'use strict';

  const ASIN = 'B0HTKKFM2T';
  const countries = {
    US:['United States','amazon.com'], GB:['United Kingdom','amazon.co.uk'],
    CA:['Canada','amazon.ca'], AU:['Australia','amazon.com.au'],
    DE:['Germany','amazon.de'], FR:['France','amazon.fr'], ES:['Spain','amazon.es'],
    IT:['Italy','amazon.it'], NL:['Netherlands','amazon.nl'], JP:['Japan','amazon.co.jp'],
    BR:['Brazil','amazon.com.br'], MX:['Mexico','amazon.com.mx'],
    IN:['India','amazon.com'], NZ:['New Zealand','amazon.com.au'],
    IE:['Ireland','amazon.co.uk'], AT:['Austria','amazon.de'], CH:['Switzerland','amazon.de'],
    BE:['Belgium','amazon.fr'], LU:['Luxembourg','amazon.de'],
    GG:['Guernsey','amazon.co.uk'], JE:['Jersey','amazon.co.uk'], IM:['Isle of Man','amazon.co.uk'],
    GI:['Gibraltar','amazon.co.uk'], LI:['Liechtenstein','amazon.de'], MC:['Monaco','amazon.fr'],
    AD:['Andorra','amazon.es'], SM:['San Marino','amazon.it'], VA:['Vatican City','amazon.it']
  };
  // Browser timezone is a best-effort hint. It is not a verified location or account region.
  const zones = {
    'Europe/London':'GB','Europe/Dublin':'IE','Europe/Berlin':'DE','Europe/Paris':'FR',
    'Europe/Madrid':'ES','Europe/Rome':'IT','Europe/Amsterdam':'NL','Europe/Vienna':'AT',
    'Europe/Zurich':'CH','Europe/Brussels':'BE','Europe/Luxembourg':'LU',
    'Europe/Guernsey':'GG','Europe/Jersey':'JE','Europe/Isle_of_Man':'IM','Europe/Gibraltar':'GI',
    'Europe/Vaduz':'LI','Europe/Monaco':'MC','Europe/Andorra':'AD','Europe/San_Marino':'SM','Europe/Vatican':'VA',
    'Asia/Tokyo':'JP','Asia/Kolkata':'IN',
    'Asia/Calcutta':'IN','America/Sao_Paulo':'BR','America/Mexico_City':'MX',
    'Pacific/Auckland':'NZ','America/Toronto':'CA','America/Vancouver':'CA',
    'America/Edmonton':'CA','America/Winnipeg':'CA','America/Halifax':'CA',
    'America/St_Johns':'CA','America/New_York':'US','America/Chicago':'US',
    'America/Denver':'US','America/Los_Angeles':'US','America/Phoenix':'US',
    'America/Detroit':'US','Pacific/Honolulu':'US','America/Anchorage':'US'
  };
  function initialCountry() {
    try {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (zones[zone]) return zones[zone];
      if (zone && zone.indexOf('Australia/') === 0) return 'AU';
      const region = typeof Intl.Locale === 'function' ? new Intl.Locale(navigator.language).region : navigator.language.match(/-([A-Z]{2})(?:-|$)/i)?.[1]?.toUpperCase();
      if (countries[region]) return region;
    } catch (_) {}
    return 'INT';
  }
  function amazonLink(country) {
    const host = countries[country]?.[1] || 'amazon.com';
    return 'https://www.' + host + '/dp/' + ASIN;
  }
  const stores = [
    {id:'amazon',name:'Amazon Kindle',url:amazonLink},
    {id:'apple',name:'Apple Books',url:()=> 'https://geo.itunes.apple.com/gb/book/id6848930264'},
    {id:'kobo',name:'Rakuten Kobo',url:()=> 'https://www.kobo.com/gb/en/ebook/volumetric-thinking'},
    {id:'fnac',name:'FNAC',url:()=> 'https://www.fnac.com/livre-numerique/a24098177/Mo-Sayyar-Volumetric-Thinking'}
  ];

  // Send retailer clicks to the consent-gated analytics integration.
  function track(store, country, surface) {
    const detail = {retailer:store,market:country,surface:surface};
    document.dispatchEvent(new CustomEvent('vt:retailer-click',{detail}));
    if (typeof window.gtag === 'function')
      window.gtag('event','retailer_click',detail);
    if (typeof window.plausible === 'function')
      window.plausible('Retailer Click',{props:detail});
  }
  function node(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value) el.textContent = value;
    return el;
  }
  function render(panel, surface) {
    const country = initialCountry();
    const list = node('div','vt-buy-stores');
    const rows = stores.map(store=>{
        const link = node('a','vt-buy-store');
        link.href = store.url(country);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.dataset.retailer = store.id;
        link.setAttribute('aria-label',store.name+' (opens in a new tab)');
        const desc = node('span','vt-buy-store-text');
        desc.append(node('span','vt-buy-store-name',store.name));
        const arrow = node('span','vt-buy-arrow','↗'); arrow.setAttribute('aria-hidden','true');
        link.append(desc,arrow);
        link.addEventListener('click',()=>track(store.id,country,surface));
        link.addEventListener('auxclick',e=>{if(e.button===1)track(store.id,country,surface);});
        return link;
    });
    list.append(...rows);
    const fallback = panel.querySelector('[data-buy-fallback]');
    if (fallback) fallback.replaceWith(list);
    else panel.append(list);
  }

  document.querySelectorAll('[data-buy-panel]').forEach(p=>render(p,'buy-page'));

  const triggers = Array.from(document.querySelectorAll('[data-buy-open]'));
  if (!triggers.length || !('HTMLDialogElement' in window) || !HTMLDialogElement.prototype.showModal) return;
  const dialog = node('dialog','vt-buy-dialog'); dialog.setAttribute('aria-labelledby','vt-buy-dialog-title');
  const close = node('button','vt-buy-close','×'); close.type='button';close.setAttribute('aria-label','Close purchase options');
  const panel = node('div','vt-buy-panel');
  const heading = node('h2','vt-buy-heading','Choose your bookstore.');heading.id='vt-buy-dialog-title';
  panel.append(heading);
  render(panel,'modal');
  dialog.append(close,panel); document.body.append(dialog);
  let opener = null;
  function dismiss(){if(dialog.open)dialog.close();}
  close.addEventListener('click',dismiss);
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();}});
  dialog.addEventListener('close',()=>{
    document.documentElement.classList.remove('vt-buy-open');
    if(opener && opener.offsetParent!==null)opener.focus({preventScroll:true});
    else document.querySelector('#nav-toggle')?.focus({preventScroll:true});
  });
  triggers.forEach(a=>{a.setAttribute('aria-haspopup','dialog');a.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault(); opener=a; dialog.showModal();
    document.documentElement.classList.add('vt-buy-open');close.focus({preventScroll:true});
  });});
})();
