# Home Solar Partners — homesolarpartners.com

A static, single-page site (HTML/CSS/JS, no build step) hosted on Cloudflare Pages.

## Deploying (Cloudflare Pages)
- Framework preset: **None**
- Build command: *(leave empty)*
- Build output directory: **/** (repo root, where `index.html` lives)
- `_headers` sets security headers and asset caching; `404.html` is served automatically for unknown paths.

## Updating styles or scripts
Pages link the stylesheet and script with a version tag, e.g. `styles.css?v=d029341`.
Whenever you change `assets/css/styles.css` or `assets/js/main.js`, change that `?v=` value
in `index.html`, `privacy.html`, `terms.html` and `404.html` so returning visitors get the new file.

## Structure
```
index.html            Main single-page site
privacy.html          Privacy Policy
terms.html            Terms of Use
404.html              Not-found page
call.html             Lead form for ads (/call), not linked from the home page or indexed
thanks.html           Shown after the form is sent (/thanks)
functions/api/lead.js Checks each lead and passes it to the Google Sheet
assets/js/meta-pixel.js  Meta Pixel and its cookie notice, on /call and /thanks only; loads only after "Accept"; change its ?v= in both pages when you edit it
lead-sheet/Code.gs    Google Apps Script that saves leads and emails you
assets/css/styles.css
assets/js/main.js     Mobile nav, header shadow, active-section highlight, video autoplay/sound (site works without JS)
assets/fonts/         Self-hosted Montserrat (SIL Open Font License)
assets/img/           Logo, photos, QR codes, social image
favicon.ico / favicon.svg / apple-touch-icon.png / site.webmanifest
robots.txt / sitemap.xml / _headers
```

## Application links (decoded from the provided QR codes)
| Audience   | QR file                                                    | Destination |
|------------|------------------------------------------------------------|-------------|
| Homeowners | `qr-homeowner-sunrun-customer-application.jpg`             | https://sunrun.my.site.com/sunrunPublicAuraSite/s/new-customer?token=1395772061 |
| Businesses | `qr-business-sunrun-referral-partner-application.jpg`      | https://forms.gle/6fprXXziUeoYjQEt7 |

The original QR files are byte-identical copies of the supplied artwork. The page displays
`*-720w.jpg` copies (resized only, verified to decode to the same URLs) for faster loading,
and links to the full-size originals.

If either destination changes, update every link that points to it in `index.html`
(search for `sunrun.my.site.com` or `forms.gle`) **and** replace the matching QR image.

## Lead form
`/call` sends leads to a private Google Sheet. Until this is set up, the form shows an error and saves nothing.
1. Create a Google Sheet. Keep it private: it will hold names, phone numbers and addresses.
2. Extensions > Apps Script: replace the contents with `lead-sheet/Code.gs` and save.
3. Project Settings > Script Properties: add `SECRET` (a long random password) and `NOTIFY_EMAIL` (where alerts go).
4. Deploy > New deployment > Web app. Execute as **Me**, access **Anyone**. Approve the permissions and copy the URL ending in `/exec`.
5. Cloudflare Pages > Settings > Variables and Secrets: add `LEAD_WEBHOOK_URL` (that URL) and `LEAD_WEBHOOK_SECRET` (the same password), both as secrets for Production, then redeploy.
6. Send a test lead from `/call` and check the sheet.

The consent wording is in both `call.html` and `functions/api/lead.js`. Change both together: the second is saved with each lead.

## Still to confirm
- **Lead form consent wording** names "Sunrun representatives"; replace it with the exact company name Sunrun gives you (in `call.html` and `functions/api/lead.js`). Leads keep the wording they agreed to.
- **Lead form consent wording** is a draft. Have it reviewed, and get Sunrun's written OK to collect and hand over leads.
- **Contact email:** `info@homesolarpartners.com` is a placeholder (index, privacy, terms).
- **Privacy Policy / Terms of Use** are plain-language starting points, not legal advice — have them reviewed.
- **"Why Sunrun" figures** come from sunrun.com/about-us and investors.sunrun.com (customer count dated August 2024). Recheck periodically.

## Credits
Photography: hero and social image supplied by Home Solar Partners (all-black rooftop panels at sunset over a pine forest; mirrored). Residential installation photo: U.S. Department of Energy (public domain), via the DOE Flickr account.
