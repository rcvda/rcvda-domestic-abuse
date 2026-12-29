# rcvda-domestic-abuse

The **Cleveland Domestic Abuse** evidence dashboard — a WordPress plugin (`[rcvda_domestic_abuse]`) showing multi-agency risk (MARAC), police-recorded crime, the criminal justice response and victim-services provision, Cleveland against the North East and England & Wales, over time.

Data is read live from the public open-data repo **[rcvda/tees-valley-domestic-abuse](https://github.com/rcvda/tees-valley-domestic-abuse)** over the jsDelivr CDN, with a bundled copy as an automatic fallback. Built on `rcvda-core` / `rcvda-base` tokens; hand-built SVG, no external JavaScript libraries. Companion to [`rcvda-da-cost`](https://github.com/rcvda/rcvda-da-cost) (the economic-cost estimate).

Recorded-crime and MARAC-referral figures measure cases reaching and recorded by the system; they are not a measure of prevalence. ONS data under OGL v3.0. MARAC figures are ONS (OGL v3.0, from SafeLives MARAC data) for 2017-18 to 2024-25 and SafeLives for 2025-26; the MIT licence does not cover third-party source figures.
