# Changelog — RCVDA Domestic Abuse

All notable changes to this plugin, most recent first. Format: `## YYYY-MM-DD — vX.Y.Z — description`.

## 2026-12-30 — v0.2.1 — The financial gap in England and Cleveland

- Two charts put a yearly cost on the refuge places between what councils commission and the Council of Europe benchmark: England by who provides them, and Cleveland by borough. RCVDA estimate from Women's Aid's 2019 unit cost, in 2025-26 prices using HM Treasury's GDP deflators.

## 2026-12-30 — v0.2.0 — Borough charts; how the VCFSE sector is filling the gap; 2026 refuge figure

- New sections: refuge and dispersed bedspaces for the four Cleveland boroughs, 2022-23 to 2025-26, from MHCLG's safe accommodation tables, with the refuge benchmark for each borough's population.
- Cleveland compared with the North East and England: refuge and dispersed bedspaces per 10,000 people, from the same tables, with the counts and populations in the tooltips.
- North East refuge spaces compared with England, 2010 to 2026.
- All refuges split into statutory and non-statutory, from Women's Aid's Annual Audits: North East refuges (2023-24 and 2024-25) and England bed spaces (2020-21 to 2024-25).
- New section, "How the VCFSE sector is filling the gap": England's refuge bed spaces against the benchmark by whether a council commissions them, how far council funding covers refuge costs, who runs services, council payments to providers in Cleveland (2025-26), and the times a household could not be supported because services were full.
- A line under both statutory headings says what the councils' figures cover.
- The North East refuge chart runs to 2026, taken directly from Women's Aid Routes to Support. Its title and tooltips no longer assume a shortfall.
- Footer: the licence line covers the new sources, and the notes say the Women's Aid data are not official statistics and the borough data are management information.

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
