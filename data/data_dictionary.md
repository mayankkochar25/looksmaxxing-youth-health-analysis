# Data Dictionary

All datasets in this folder are compiled strictly from published public-health guidance, peer-reviewed studies, and verified 2026 news/policy reports. Geography, sample size, and year are preserved per row so incompatible studies are never merged.

## 1. `substance_risk_matrix.csv`
- `practice`: Name of the habit, non-drug extreme practice, or substance.
- `category`: One of `Softmaxxing`, `Extreme Non-Drug`, or `Unregulated / Off-Label Drugs`.
- `evidence_status`: Clinical evidence summary (`Evidence-backed`, `Harmful / No evidence`, `Unapproved`, `Prescription-only`, etc.).
- `legal_status_summary`: High-level legal/regulatory status across US/UK/EU/global contexts.
- `primary_documented_risks`: Key documented adverse effects or safety notes.
- `risk_tier`: Ordinal rubric from `1` (lowest risk / healthy habit) to `5` (severe/fatal or extreme irreversible risk).
- `organ_system`: Primary organ system(s) affected.
- `source`: Primary reference (e.g., WHO, AAD, UKAD 2026, Poison.org 2026).

## 2. `youth_prevalence_benchmarks.csv`
- `study_id`: Unique study key (`ukad_2026_youth`, `ukad_2026_parents`, `sagoe_2014_global`, `yrbs_pmc9762502`, `canada_pmc10571510`).
- `source_name`: Publishing institution or journal.
- `geography`: Country or global meta-analysis scope.
- `population`: Target demographic or subgroup.
- `sample_size`: Respondent count (`n`), or number of pooled studies (`187`) for Sagoe et al. (2014). `0` indicates pooled wave counts vary (documented in `notes`).
- `year_collected`: Data collection window or publication year.
- `metric_name`: Exact survey or meta-analysis indicator.
- `value_pct`: Reported percentage (`0-100`).
- `notes`: Caveats and methodological context.

## 3. `documented_incidents_2026.csv`
- `event_date`: ISO year-month (or `2026-00` for undated rumor fact-check).
- `entity`: Person, organization, or rumor subject.
- `category`: `Incident`, `Legal`, `Policy Report`, `Media`, or `Fact-Check`.
- `status`: `verified` or `unconfirmed`.
- `summary`: Factual, neutral summary.
- `source_note`: Attribution note.

## 4. `creator_ecosystem.csv`
- `creator`: Public creator name / alias.
- `handle_or_alias`: Social handle or brand name.
- `region`: Primary geography (`US / Global`, `Global`, or `India`).
- `primary_tier`: `Softmaxxing`, `Mixed`, `Hardmaxxing`, or `Course Funnel`.
- `monetization_model`: Observable revenue channel (no unverified earnings claims).
- `content_focus`: Main appearance/fitness topics.
- `notable_context`: Neutral public context.
- `reference_url`: External reference link.
