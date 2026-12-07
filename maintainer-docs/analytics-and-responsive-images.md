# Website measurement and responsive images

The website is an enquiry preparation site. Preparing a draft or opening an email app does not prove that an enquiry was delivered.

## GA4 resource

Recreated on December 7, 2026 under yuanenbag@gmail.com (account YUANEN, ID 418777053). The former property 557069828 retains historical data under the old account; it was not deleted or migrated.

- Property: YUANEN - yuanenbag.com; property ID 567645792.
- Web stream: YUANEN Website; stream ID 16493902344.
- Stream URL: https://yuanenbag.com.
- Public measurement ID: G-7V3Z7X6D69.
- Time zone: China (GMT+8); currency: CNY.
- Enhanced measurement is disabled. In particular, automatic form and outbound-link tracking must remain disabled because enquiry mailto URLs contain customer details.

Production builds default to the public measurement ID `G-7V3Z7X6D69`; no new Vercel login or environment setting is required. `SITE_GA4_MEASUREMENT_ID` may override it; an explicitly empty value disables analytics. Preserve the existing indexing and base-path settings. Preview builds and non-root builds omit the measurement ID. Runtime collection also requires the canonical hostname, an indexable page, and explicit visitor consent.

The visitor can reject statistics or change their choice on the privacy page. Only after permission does the browser load gtag.js. Ads storage, ads personalization, and Google signals are disabled. Page location excludes query strings and fragments; referrer is reduced to its origin. Manual enquiry events contain only the action and destination measurement ID, never form values or generated mailto URLs.

| Event | Actual meaning |
| --- | --- |
| page_view | A consenting visitor viewed a page |
| enquiry_draft_prepared | The visitor prepared a local enquiry draft |
| enquiry_brief_download | The visitor clicked Download brief |
| enquiry_email_open | The visitor clicked Open email app |

Do not label these actions as delivered leads. Actual enquiry delivery would need a separate, verified workflow.

Deployment acceptance requires live HTML and asset checks, consent behavior, and observed receipt of events in the correct GA4 property. Creating the resource or passing local tests alone does not prove receipt.

## Account ownership change (December 7, 2026)

Search Console https://yuanenbag.com/ retains verified owner yuanenbag@gmail.com. Removed messigoat147@gmail.com from its user list and removed that user's HTML meta verification token from index.html. Keep the HTML verification file for the remaining owner. Google Ads onboarding created customer ID 833-963-0947; billing and campaign activation are not completed.

## Image generation

`scripts/prepare-responsive-images.mjs` generates 384, 768, and 1280 pixel WebP candidates below each original's width, then writes `src/responsive-image-manifest.json`. Existing sharp is used; originals are retained. The nine sources were selected from the October 2 PageSpeed image-delivery findings. The manifest is shared by the homepage hero, factory photo, catalog cards, and product gallery. The enlarged image retains the original and loads lazily.

Run `pnpm run build` followed by `pnpm run verify`. Verification checks consent and data exclusions, production build gates, candidate dimensions, asset references, and permanent legacy redirects.

## Performance baseline and search evidence

The October 2 mobile homepage PageSpeed test scored 92: FCP 0.9 s, LCP 3.3 s, TBT 20 ms, CLS 0. It reported 1,289 KiB potential image savings. There was no CrUX field data; this is a lab baseline, not a Core Web Vitals field pass.

Baseline: https://pagespeed.web.dev/analysis/https-yuanenbag-com/s5k7bewkxj?form_factor=mobile

All 138 sitemap URLs were checked with HTTP 200, unique titles and descriptions, one H1, self canonicals, and no noindex. Search Console inspection identified two discovered but unindexed ice-pack pages. The June 29–September 29 query/page result contained only three low-volume impressions, insufficient evidence to merge product variants for keyword cannibalization. Reinspect after Google recrawls; do not promise immediate indexing or rankings.

Legacy category routes retain their existing language-specific destinations and change from temporary 307 to permanent 308. Verify these on Vercel after deployment; the local preview server does not emulate Vercel routes.

## Initial styles

Prerendering uses the pinned build-only Beasties dependency to inline styles matched by each page's HTML, including responsive rules. The complete shared stylesheet loads with `media="print"` and switches to `all` on load. A normal stylesheet inside `noscript` preserves styling when JavaScript is disabled. The shared stylesheet is not pruned.

Always include client-rendered analytics consent styles and every `:has()` rule. The extractor does not reliably match these relational selectors; dropping them changed product-card padding and image heights during slow stylesheet delivery. Preserve their cascade order with the other extracted rules.

`verify-critical-css.mjs` checks all 141 documents for initial header, consent and relational image styles, asynchronous loading and an existing no-JavaScript fallback. Browser acceptance should compare layout with the complete stylesheet blocked and loaded, then exercise mobile navigation and product galleries. Inline CSS increases HTML size, so confirm the net effect with a live mobile PageSpeed test after deployment. Field Core Web Vitals still require real-user data.
