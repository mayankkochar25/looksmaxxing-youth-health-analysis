# Looksmaxxing & Youth Health: A Risk-Stratified Public Health Analysis

**Author:** Mayank Kochar  
**Live Demo:** https://mayankkochar25.github.io/looksmaxxing-youth-health-analysis/

## Executive Summary
Online appearance-optimization culture ("looksmaxxing") spans two very different worlds. At one end are low-risk, evidence-backed habits ("softmaxxing") such as resistance training, adequate sleep, whole-food protein, and daily sunscreen. At the other are extreme non-drug practices ("bonesmashing", severe calorie restriction) and unregulated or off-label drugs—including SARMs, anabolic-androgenic steroids (AAS), injected peptides (Melanotan II, grey-market retatrutide), DNP, and off-label oncology drugs like erdafitinib.

This case study synthesizes public-health data, peer-reviewed prevalence benchmarks, and verified 2026 policy/news records without merging incompatible samples or repeating unverified rumors.

## Key Metrics & Source Methodology
- **UKAD / Censuswide (May 2026; collected April 2026; n=1,043 aged 16–25):** 33% reported lifetime online SARMs purchase after social media exposure (39% male, 29% female); ~20% past-year; ~6.7% past-month; 29% weekly+ exposure (5% daily+); ~25% unaware of health risks.
- **UKAD / Censuswide Parent Sample (April 2026; n=1,000 parents/carers aged 29+ of 14–19-year-olds):** 45% confident understanding SARMs risks; 43% no confidence at all.
- **Global / US / Canadian AAS Benchmarks (kept separate):**
  - Sagoe et al. (2014, *Annals of Epidemiology*, 187 studies): 3.3% global lifetime AAS prevalence (6.4% males, 1.6% females).
  - US YRBS Analysis (`PMC9762502`): 2.98% US adolescent AAS prevalence (3.46% boys, 2.41% girls).
  - Canadian Study of Adolescent Health Behaviors (`PMC10571510`, n=2,774): 1.6% lifetime AAS use; 20.5% of users reported using larger amounts or longer than intended.
- **Fact-Check Note:** Viral claims of a teen dying from looksmaxxing-related human growth hormone (HGH) have **no verified 2026 primary news or coroner report** and are flagged `unconfirmed` in `data/documented_incidents_2026.csv`.

## SQL & Python Approach
- `analysis.sql`: Uses CTEs, `CASE` pivots, ratios, and window functions (`RANK()`) to compute youth/parent awareness gaps, keep cross-study AAS benchmarks separate, and aggregate risk-tier counts by category and organ system.
- `analysis.py`: Loads all CSVs, checks duplicates/missing values, and exports `data/summary_metrics.json` with strict `allow_nan=False` serialization and round-trip `json.loads()` verification.

## Key Findings
1. **Risk bifurcation is stark:** All 4 softmaxxing habits sit at Tier 1; every extreme non-drug practice and almost every unregulated drug sits at Tier 4–5.
2. **Knowledge gap drives exposure:** Roughly 1 in 4 UK youth respondents were unaware of SARMs risks, while 43% of parents reported zero confidence in understanding them.
3. **Grey-market & oncology misuse is emerging:** Poison.org (2026) highlights severe risks from unregulated peptides and off-label erdafitinib ("heightmaxxing"), including premature growth-plate closure within 3–9 months.

## Three Actionable Recommendations
1. **Platform-level ad & age-gating rules:** Restrict algorithmic promotion and paid ad funnels for SARMs, peptides, and appearance-altering courses to minors (aligned with the June 2026 Centre for Young Lives UK report).
2. **Parent & school health literacy:** Pair honest strength/nutrition education with plain-language briefings on SARMs, steroids, and skin-bleaching pressures so adults close the 43% confidence gap.
3. **Targeted oversight of grey-market sellers:** Tighten enforcement against "research chemical" storefronts selling unapproved SARMs, Melanotan II, retatrutide, and DNP to consumers.
