# Architecture: /linkedin-workshop (2026-12-07)

**Page job:** cold-traffic offer page (traffic source unknown → architect for the coldest segment). Conversion = a WhatsApp chat opened with the package prefilled.

**Ad promise:** none yet. When ads run, put the ad's exact promise in the hero eyebrow or subhead (e.g. "3-hour LinkedIn workshop, from 10 KWD").

| # | Section | One job |
|---|---|---|
| 1 | Hero (+ before/after card on desktop, below on phone) | What / who / what to do, in 5 seconds |
| 2 | Problem (3 pains from voc.md) | Make the status quo costly |
| 3 | Infographic: how a recruiter finds you | Mechanism: why the profile, not effort, is the problem |
| 4 | Before / after | Make the outcome visible |
| 5 | 3-hour agenda timeline | Answer "what exactly do I get for 3 hours" |
| 6 | Two seats (10 / 15 KWD) + risk reversal | The offer; recommend the bundle |
| 7 | Proof (4.9 Google, 2 verbatim reviews) | Trust near the price |
| 8 | For / not for | Qualify, and pre-empt "job guarantee" |
| 9 | FAQ (FAQPage schema) | Objections: date, Zoom, payment, guarantee |
| 10 | Closing question CTA | Catch the scrollers |

**Cut:** site nav (exits) → logo + one WhatsApp button only; full footer link farm → logo, privacy, terms; floating WhatsApp bubble → replaced by a phone sticky bar (sets `body[data-sticky-cta]` so the consent bar steps up); countdowns/fake scarcity (no real date or seat limit yet).

**Friction budget:** 0 form fields · 1 step (tap → WhatsApp with message prefilled) · 1 primary action (book), 2 package variants of it · exit links: 2 (privacy, terms) + logo.

**Proof placement:** rating in hero trust line; reviews directly after the price cards; risk reversal under the price cards.

**Mobile:** H1 ≤ 3 lines at 375px; hero CTA above the fold; sticky "Book on WhatsApp · from 10 KWD" bar after the hero scrolls away, hidden at the closing CTA.
