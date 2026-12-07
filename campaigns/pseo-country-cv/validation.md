# PSEO validation: "[GCC country] CV format"
2026-12-07 · Verdict: **RESHAPE**. This is not a programmatic library. It's 3 hand-written country guides (Qatar, Saudi Arabia, UAE) built on a shared, sourced country dataset, plus fixing the two near-duplicate Bahrain/Oman guides.

**Data dictionary (dataset.csv).**
- *Identity fields:* country, slug, status.
- *Uniqueness fields:* the country's localisation programme and 3 dated facts about it, the national ID to keep off a CV, and the BrandMyProfile pages that already serve the country.
- *Demand fields:* autocomplete phrasings beyond the stem, with examples.
- *Bookkeeping:* sources (URLs) and last_verified.

**Completeness:** 6 rows. 3 pass the 3-fact bar (Qatar, Saudi Arabia, UAE), Kuwait is already live, and Bahrain and Oman go to the backlog.

## Why this pattern, and why not a library
Two things pointed here:
- The 2026-12-07 site audit found the Oman and Bahrain "best CV writing service" guides 90% identical.
- Search Console (24 h, 2026-12-07) shows Qatar with 15 impressions against Kuwait's 17, and Qatar pages at better positions.

The pattern tested was `<country> cv format` and `cv writing services <country>` for 7 markets.

## Test 1: Modifier spread. PASS for 4 countries, FAIL for 2
Autocomplete beyond the typed phrase (2026-12-07):
- **"[country] cv format": 9 phrasings each** for Kuwait, Qatar, Saudi, UAE and Dubai. Each set includes file intent ("pdf", "pdf free download", "word"), "2026", and role variants ("qatar cv format for nurses", "uae cv format for teachers", "saudi cv format in english").
- **Bahrain and Oman: 2 each** ("pdf", "job cv format").
- **"cv writing services [country]": 0–3 each.** Commercial demand is thin everywhere and is served by the existing country pages.

So demand fans out across **4 countries**, not 7, and the market can't grow past the GCC. That's editorial scale, not programmatic scale.

## Test 2: Anti-doorway. PASS with the dataset, FAIL as find-replace
- Today's Oman and Bahrain guides are the failure case: one page with the country name swapped (90% similar).
- A Qatar guide and a Saudi guide written from the dataset answer different questions with different facts:
  - Qatarization under Law 12 of 2024 and the 20%-by-2030 target;
  - Saudization's new Nitaqat phase, which counts only Qiwa-documented contracts;
  - Emiratisation's 10% target with AED 10,000-a-month penalties;
  - which national ID to leave off the CV;
  - local role variants (nurses in Qatar, teachers in the UAE).
- A reader of the Qatar page learns things the Saudi page doesn't tell them.

## Test 3: Dataset. PASS for 3 rows at spot-check depth
Each of Qatar, Saudi Arabia and the UAE has 3 dated localisation facts with sources (dataset.csv).
**Still to verify before writing:**
- how each country's national ID is referred to in applications;
- each country's main job portals;
- professional licensing for nurses and teachers (Qatar MOPH, Saudi SCFHS, UAE DHA/DOH). The searches didn't confirm these.

No fact goes into a page without a fetched source.

## Test 4: Capacity. PASS
3 new pages on a ~110-URL site is about a 3% increase. There's no ramp risk.

## The plan
| Order | Page | Why first |
|---|---|---|
| 1 | /blog/qatar-cv-format-guide | Qatar impressions ≈ Kuwait's in Search Console; 9 phrasings incl. "for nurses"; /qatar pages already rank 6–7 |
| 2 | /blog/saudi-cv-format-guide | 9 phrasings incl. "in english"; biggest job market; fast-changing Saudization rules make a dated page citable |
| 3 | /blog/uae-cv-format-guide | 9 + 9 (Dubai) phrasings, but the most competitive results (Labeeb, StylingCV, VisualCV) |
| fix | Bahrain + Oman guides | Rewrite each with its own facts, or merge into one "Bahrain & Oman" page with a 301 from the other. Owner's call; merging is faster |

Each guide follows the Kuwait guide's structure (template.md) and links to:
- the country's /services/cv-writing and /pricing pages;
- the Kuwait guide as a sibling;
- the GCC CV format guide as the hub;
- the free template pack.

The template pack can stay a single pack with a "country notes" line rather than four near-identical Word files.

## Measurement
- **Search Console:** filter pages by `-cv-format-guide`. Record impressions, clicks and position for each guide at 30 and 60 days.
- **60-day rule:** any guide with 0 impressions 60 days after confirmed indexing gets enriched or merged into the GCC hub.
- **Quarterly re-check:** "qatar cv format", "saudi cv format" and "uae cv format" in the AI-search question set, to see whether the guide is cited.
- **Refresh:** localisation rules change yearly. `last_verified` is the clock, so re-verify every January and update the visible "Updated" date only when the facts change.

## Sources and assumptions
- Autocomplete for 14 stems (7 countries × 2 patterns) and 3 live searches for localisation facts, all on 2026-12-07; no volume tool.
- Search Console 24-hour screenshots from the owner (2026-12-07) and the SEOmator crawl from the same day.
- Unverified: national-ID wording, job portals and professional licensing per country. Those must be checked before each guide is written; I can do that for Qatar first (~10 min).
