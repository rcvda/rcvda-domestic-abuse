=== RCVDA Domestic Abuse ===
Contributors: RCVDA
Requires at least: 6.0
Tested up to: 6.6
Stable tag: 0.2.0
License: MIT

The Cleveland Domestic Abuse evidence dashboard — MARAC caseload, police-recorded crime, the criminal justice response and victim-services provision, Cleveland against the North East and England & Wales, over time.

== Description ==
Renders the dashboard via the [rcvda_domestic_abuse] shortcode: headline KPI tiles with the counts
behind every rate, and hand-built SVG trend charts for multi-agency risk (MARAC), police-recorded
domestic abuse, the criminal justice response (the "justice gap" of rising crimes against falling
prosecutions, with a high stable conviction rate), and North East victim-services provision.

Data is read live from the public open-data repo rcvda/tees-valley-domestic-abuse over the jsDelivr
CDN, with a bundled copy inside the plugin as an automatic fallback. Area colours
follow RCVDA's DESIGN.md and track the site's dark mode. No external JavaScript libraries
are used. Companion to rcvda-da-cost (the economic-cost estimate), cross-linked via the cost_url attribute.

Recorded-crime and MARAC-referral figures measure cases reaching and recorded by the system; they are
not a measure of prevalence.

== Shortcode ==
[rcvda_domestic_abuse]                              — the dashboard, live
[rcvda_domestic_abuse source="bundled"]             — self-contained from the bundled copy
[rcvda_domestic_abuse cost_url="/cross-cutting/domestic-abuse-cost/"] — cross-link to the cost dashboard
[rcvda_domestic_abuse ref="main"]                   — branch or commit of the data repo to read
[rcvda_domestic_abuse title="none"]                 — render without the masthead heading

== Sources ==
SafeLives MARAC national dataset; ONS Domestic abuse prevalence and victim characteristics, Domestic
abuse and the criminal justice system, and Domestic abuse victim services (Appendix tables). ONS data
under OGL v3.0. MARAC figures are ONS (OGL v3.0, from SafeLives MARAC data) for 2017-18 to 2024-25 and SafeLives for 2025-26; refuge figures are ONS (OGL v3.0) to 2025 and Women's Aid for 2026; MHCLG data under OGL v3.0; the MIT licence does not cover third-party source figures.

== Changelog ==
See CHANGELOG.md in the repository.
