# Family Weather site

The public pages for Family Weather: Side by Side, served by GitHub Pages from the root of `main`.

- `/` landing page: a living two-sky window (`home.js`, typical monthly highs and live local times, worked out on the page with no network calls), a Try it comparison, the 18 s film (`media/`), a day-apart story (`images/story/`) and Free vs Plus
- `/privacy/` privacy policy (linked from the app's Plus screen and App Store Connect)
- `/support/` support page (App Store Connect support URL)
- `/duo/` page for iPhone Duo owners (links to the Duo custom product page, ct=site-duo)
- `/compare-weather-two-cities/`, `/weather-where-your-parents-live/`, `/long-distance-family-ideas/` articles
- December 2026 articles: `/best-time-to-call-family-time-zones/`, `/weather-where-your-kid-is-at-college/`, `/check-on-family-during-a-storm/`, `/weather-app-for-grandparents/`, `/family-weather-widget/`, `/long-distance-relationship-weather/`
- `sitemap.xml` lists every page; add new pages to it
- `og-image.png` (1200x630) is the link preview image; `images/` holds screenshots cut from the 1.1 app preview

App Store links carry `data-ct="site-..."` naming where they sit, so campaign tokens can be added in one pass once the provider token is known.

Plain HTML and one stylesheet, no build step. `.nojekyll` keeps GitHub Pages from running Jekyll.

## Before publishing

- The home page body and the three articles describe 1.1 (iPad, Apple Watch, the radar in the US and Canada, the Harvest theme) and link to the App Store. Publish them only once 1.1 is Ready for Distribution. The Harvest bullet in `long-distance-family-ideas/` carries a note on when to cut it.
- If an article goes out after November 13, 2026, set its `datePublished`, `dateModified` and `article:published_time` to the real day.
- Google's Rich Results Test marks the home page's Software App item invalid ("Either aggregateRating or review should be specified"). That is expected until the app has real App Store ratings. Never add ratings or reviews by hand.

## Home page rules (December 2026)

- The home page never fetches weather. The two-sky window and Try it use typical monthly highs written into `home.js` and the visitor's own clock, and say so on the page. A live feed would need a licence and would send each visitor's city to a third party.
- No analytics, pixels or tracking scripts, ever. Installs are counted in App Store Connect through the `ct` campaign tokens on store links.
- Tester quotes go in the commented block under the privacy chips, only with each person's written OK. No star rating until the App Store shows about 50 ratings.
- No prices on the site: they differ by country and change. The App Store shows them.
- The film loads nothing until it's played (`preload="none"`). Keep `media/` files small (the film is 720x1280, about 1 MB).
