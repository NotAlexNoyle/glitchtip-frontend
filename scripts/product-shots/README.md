# Marketing product stills

Shoots the homepage product images from a running GlitchTip frontend against
the local "Acme Shop" demo org. `mkt-product-tour` animates them with CSS (list,
row hover, detail, pan, back), so there is no video, cursor or loading state.

| Still                                | Used by                                                 |
| ------------------------------------ | ------------------------------------------------------- |
| hero-list, hero-detail               | Hero tour (TypeError); the errors tour reuses hero-list |
| errors-detail                        | Errors tab (IntegrityError)                             |
| performance-list, performance-detail | Performance tab (POST /api/checkout)                    |
| uptime-list, uptime-detail           | Uptime tab (Checkout API health)                        |
| logs                                 | Logs tab (single still)                                 |

1. Serve the frontend you want to show (current master plus any design MRs),
   proxied to the local backend.
2. Mint a session cookie for the dev user (cache session engine) and save it.
3. `OUT=stills SID=<sessionid> PWE=<chrome-headless-shell> node shoot.mjs`
4. `./encode.sh stills ../../projects/marketing/public/assets/home/product`
   writes each still at 1000w, 1300w, 1950w and 2600w, as AVIF and WebP.
5. Copy the boxes from `stills/hover.json` into
   `projects/marketing/src/app/shared/product-tour/product-shots.ts`, so each
   hover still sits over the row that opens.

The shooter freezes the browser clock just after the demo seed and stages the
API so it reads like a busy shop: the demo issues (any status, junk dropped) get
production-sized counts, users, ages and trend shapes, matched on the detail
page through the issue and its tags; the transaction list gets a full set of
routes and the checkout transaction a span breakdown; ten monitors are up, and
Checkout API health shows a slowdown and a recovered timeout; logs are a
generated multi-service stream. Logs were seeded later, so the clock moves
forward for that shot.

Mint the session with the allauth fields too, or the app shows the login page:
`_auth_user_backend` from `AUTHENTICATION_BACKENDS` plus an
`account_authentication_methods` record.

## Documentation stills

`docs-shoot.mjs` shoots the screenshots in `projects/marketing/public/documentation`.
Getting started walks through a "Fernhill Coffee" org; the feature pages use
Acme Shop with the staging above.

1. Serve current master, proxied to the local backend, and mint a session as
   above.
2. Seed the walk-through org. TOKEN must belong to the same user as SID, or the
   org lands where the shooter can't see it:
   `API=http://localhost:8000 TOKEN=<token> node docs-seed.mjs`
3. `OUT=docs SID=<sessionid> PWE=<chrome-headless-shell> node docs-shoot.mjs`
   (pass shot names, such as `logs new-monitor`, to retake only those).
4. `./docs-encode.sh docs ../../projects/marketing/public/assets/documentation`
   writes `<name>@1x.webp` and `@2x.webp` and prints the 1x sizes for the
   `width`/`height` on each docs `<img>`.

Forms are filled, never submitted. In the browser only, the org borrows Acme
Shop's plan (picking one would create a Stripe test customer), DSNs read
`app.glitchtip.com`, and the setup-guide shot hides the seeded error.

The Acme Shop staging in `docs-shoot.mjs` is a copy of the staging this shooter
had when the docs stills were made, so the docs can trail the homepage stills.
Move both onto one shared module before changing either.
