# Volumetric Thinking purchase selector

The home page opens a native dialog. Direct visits to `/buy/` load the standalone purchase page.
Both use `retailers.js` and `retailers.css` so the retailer rows are consistent.

## Store maintenance

The store configuration and Amazon ASIN are in `retailers.js`. When changing the
destinations, also update the no-JavaScript fallback in `index.html`.
Amazon uses known Kindle domains; the browser timezone and locale provide a
best-effort default and the storefront selector overrides it. No location
permission, IP lookup, cookie or remembered reader preference is used. Apple
uses its geo-redirect URL. Kobo and FNAC links open their verified UK/French
listing, with storefront/account region selection handled by the retailer.

## Analytics

No analytics provider is currently installed. A click emits the custom DOM event
`vt:retailer-click` with `retailer`, `market`, and `surface` properties.
The event is also forwarded to an existing Google Analytics `gtag` or Plausible
function if present. It does not itself send data or retain a log; attach an
owner-approved analytics service to collect aggregate totals. Do not enable
tracking without the appropriate site privacy/consent configuration.

The Amazon link uses the previously recorded Kindle ASIN B0H7XPTPNV; Amazon
returned an unsupported-session error during the latest verification attempt.
The selector includes a localized title/author search link as a fallback.
