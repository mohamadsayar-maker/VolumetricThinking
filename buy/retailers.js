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
    BE:['Belgium','amazon.fr']
  };
  // Browser timezone is a best-effort hint. It is not a verified location or account region.
  const zones = {
    'Europe/London':'GB','Europe/Dublin':'IE','Europe/Berlin':'DE','Europe/Paris':'FR',
    'Europe/Madrid':'ES','Europe/Rome':'IT','Europe/Amsterdam':'NL','Europe/Vienna':'AT',
    'Europe/Zurich':'CH','Europe/Brussels':'BE','Asia/Tokyo':'JP','Asia/Kolkata':'IN',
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
      const region = new Intl.Locale(navigator.language).region;
      if (countries[region]) return region;
    } catch (_) {}
    return 'INT';
  }
  function amazonLink(country) {
    const host = countries[country]?.[1] || 'amazon.com';
    return 'https://www.' + host + '/dp/' + ASIN;
  }
  const stores = [
    {id:'amazon',name:'Amazon Kindle',detail:c=>countries[c]?.[1] || 'amazon.com',url:amazonLink},
    {id:'apple',name:'Apple Books',detail:()=> 'Apple Books · local storefront',url:()=> 'https://geo.itunes.apple.com/gb/book/id6848930264'},
    {id:'kobo',name:'Rakuten Kobo',detail:()=> 'Kobo · choose your country in store',url:()=> 'https://www.kobo.com/gb/en/ebook/volumetric-thinking'},
    {id:'fnac',name:'FNAC',detail:()=> 'French storefront',url:()=> 'https://www.fnac.com/livre-numerique/a24098177/Mo-Sayyar-Volumetric-Thinking'}
  ];

  // Analytics integration hook. No remote tracking until the owner connects a provider.
  // A provider can subscribe to `vt:retailer-click`; gtag/plausible integrations are opt-in.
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
    let country = initialCountry();
    const list = node('div','vt-buy-stores');
    const region = node('label','vt-buy-market');
    const label = node('span','', 'Amazon storefront');
    const select = node('select');
    select.setAttribute('aria-label','Amazon storefront');
    select.append(new Option('International','INT'));
    Object.keys(countries).sort((a,b)=>countries[a][0].localeCompare(countries[b][0])).forEach(c=>select.append(new Option(countries[c][0],c)));
    select.value = country;
    region.append(label,select);

    const search = node('a','vt-buy-search','Find on Amazon if the listing is unavailable ↗');
    search.target='_blank';search.rel='noopener noreferrer';
    function draw() {
      const host = countries[country]?.[1] || 'amazon.com';
      search.href='https://www.'+host+'/s?k='+encodeURIComponent('Volumetric Thinking Mo Sayyar')+'&i=digital-text';
      const rows = stores.map(store=>{
        const link = node('a','vt-buy-store');
        link.href = store.url(country);
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.dataset.retailer = store.id;
        link.setAttribute('aria-label',store.name+' (opens in a new tab)');
        const desc = node('span','vt-buy-store-text');
        desc.append(node('span','vt-buy-store-name',store.name),node('span','vt-buy-store-detail',store.detail(country)));
        const arrow = node('span','vt-buy-arrow','↗'); arrow.setAttribute('aria-hidden','true');
        link.append(desc,arrow);
        link.addEventListener('click',()=>track(store.id,country,surface));
        link.addEventListener('auxclick',e=>{if(e.button===1)track(store.id,country,surface);});
        return link;
      });
      list.replaceChildren(...rows);
    }
    select.addEventListener('change',()=>{country=select.value;draw();});
    draw();
    const fallback = panel.querySelector('[data-buy-fallback]');
    if (fallback) fallback.replaceWith(list,region,search);
    else panel.append(list,region,search);
    search.addEventListener('click',()=>track('amazon-search',country,surface));
    const print = node('p','vt-buy-print');
    const a = node('a','', 'Join the print waitlist ↗'); a.href='https://tally.so/r/ob1Gd5';a.target='_blank';a.rel='noopener noreferrer';
    print.append(node('span','','Prefer a physical copy?'),a);
    panel.append(print);
  }

  document.querySelectorAll('[data-buy-panel]').forEach(p=>render(p,'buy-page'));

  const triggers = Array.from(document.querySelectorAll('[data-buy-open]'));
  if (!triggers.length || !('HTMLDialogElement' in window) || !HTMLDialogElement.prototype.showModal) return;
  const dialog = node('dialog','vt-buy-dialog'); dialog.setAttribute('aria-labelledby','vt-buy-dialog-title');
  const close = node('button','vt-buy-close','×'); close.type='button';close.setAttribute('aria-label','Close purchase options');
  const panel = node('div','vt-buy-panel');
  const heading = node('h2','vt-buy-heading','Choose your bookstore.');heading.id='vt-buy-dialog-title';
  panel.append(heading,node('p','vt-buy-intro','Get the digital edition of Volumetric Thinking.'));
  render(panel,'modal');
  const full = node('a','vt-buy-full','Open shareable purchase page');full.href='/buy/';panel.append(full);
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
