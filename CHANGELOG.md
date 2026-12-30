# Changelog — RCVDA Domestic Abuse

All notable changes to this plugin, most recent first. Format: `## YYYY-MM-DD — vX.Y.Z — description`.

## 2026-12-29 — v0.1.6 — Council of Europe glossary rollover and benchmark source

- The refuge benchmark links to its source, paragraph 135 of the Istanbul Convention's explanatory report.
- Council of Europe has a glossary rollover. The glossary now reads the combined `clr` feed; the five terms already used have the same definitions there.

## 2026-12-29 — v0.1.5 — Originators named first and linked; refuge definition

- Source lines lead with the body that collects the data (SafeLives, Home Office, Crown Prosecution Service, Women's Aid Routes to Support), linked, then the ONS table it is published in.
- The refuge chart says what a bed space is, that council-funded and other refuges are both counted, and when.

## 2026-12-29 — v0.1.4 — Glossary rollovers

- The first mention of domestic abuse (DA), MARAC, SafeLives, Cleveland and CSEW carries a rollover with its definition and source, read from the shared `rcvda-glossary` feed (`clr.da` lens) with a bundled fallback. Works by mouse, keyboard and touch.

## 2026-12-29 — v0.1.3 — House card layout

- Every chart card carries its own linked "Source:" line under a rule, through the single source registry, as on the other dashboards.
- Charts, keys and source lines sit level across each row (CSS subgrid, with a flex fallback), per WEB-PLATFORM.md *Data dashboards — display rules*.

## 2026-12-29 — v0.1.2 — Readable charts at every width

- Charts are drawn at the width they occupy and redrawn when it changes, so axis text stays 13px on phones and desktop instead of shrinking with the chart.
- Year labels thin out to fit, always keeping the latest year.

## 2026-12-29 — v0.1.1 — Reference line on the bar charts

- The dashed recommended/benchmark line now runs the full width of the chart (a flat level per year for MARAC, one continuous line for the refuge benchmark) and is legible across tall bars in light and dark, in place of a sloped line on a card-coloured band that cut through the bars.
- Every year is labelled on the bar charts where there is room.

## 2026-12-29 — v0.1.0 — Initial release

- The Cleveland Domestic Abuse evidence dashboard via the `[rcvda_domestic_abuse]` shortcode: headline KPI tiles (counts behind every rate), MARAC cases-per-10k (Cleveland vs North East vs England & Wales) and cases-vs-recommended-level, police-recorded DA crimes indexed to 2015-16, the Cleveland "justice gap" (recorded crimes against CPS prosecutions, with the conviction rate in tooltip), and North East refuge bed spaces against the Council of Europe benchmark.
- Hand-built SVG charts, no external libraries; area colours per DESIGN.md (North East rust, neutral England & Wales), Analysis Function duo for non-area series, light and dark; theme-aware tooltips via dedicated `--rda-tip-bg`/`--rda-tip-ink` tokens; sources through a single linked registry; the recorded-crime framing note shipped with the figures.
- Data read live from `rcvda/tees-valley-domestic-abuse` over jsDelivr `@main`, with a bundled fallback. Companion to `rcvda-da-cost`, cross-linked via `cost_url`.
