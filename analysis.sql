-- Looksmaxxing & Youth Health Analysis
-- Dialect: Standard SQL / DuckDB / SQLite compatible (CTEs, window functions, CASE)
-- Author: Mayank Kochar

-- 1. UKAD / Censuswide (May 2026) Awareness & Parent Confidence Gap
WITH ukad_youth AS (
    SELECT
        metric_name,
        value_pct
    FROM youth_prevalence_benchmarks
    WHERE study_id = 'ukad_2026_youth'
),
ukad_parents AS (
    SELECT
        metric_name,
        value_pct
    FROM youth_prevalence_benchmarks
    WHERE study_id = 'ukad_2026_parents'
)
SELECT
    'Youth (16-25, n=1,043)' AS cohort,
    MAX(CASE WHEN metric_name LIKE 'Lifetime% (All)' THEN value_pct END) AS lifetime_purchase_pct,
    MAX(CASE WHEN metric_name LIKE 'Unaware%' THEN value_pct END) AS unaware_of_risk_pct,
    ROUND(
        MAX(CASE WHEN metric_name LIKE 'Unaware%' THEN value_pct END) /
        NULLIF(MAX(CASE WHEN metric_name LIKE 'Lifetime% (All)' THEN value_pct END), 0) * 100,
        1
    ) AS unaware_to_purchase_ratio_pct
FROM ukad_youth
UNION ALL
SELECT
    'Parents (29+, n=1,000)' AS cohort,
    MAX(CASE WHEN metric_name LIKE 'Confident%' THEN value_pct END) AS confident_pct,
    MAX(CASE WHEN metric_name LIKE 'No confidence%' THEN value_pct END) AS no_confidence_pct,
    ROUND(
        MAX(CASE WHEN metric_name LIKE 'No confidence%' THEN value_pct END) -
        MAX(CASE WHEN metric_name LIKE 'Confident%' THEN value_pct END),
        1
    ) AS confidence_gap_pp
FROM ukad_parents;

-- 2. Cross-Study AAS Prevalence Comparison (Kept Separate by Geography & Design)
SELECT
    study_id,
    geography,
    population,
    sample_size,
    year_collected,
    metric_name,
    value_pct,
    CASE
        WHEN study_id = 'sagoe_2014_global' THEN 'Global Meta-Analysis (187 studies)'
        WHEN study_id = 'yrbs_pmc9762502' THEN 'US National Youth Survey'
        WHEN study_id = 'canada_pmc10571510' THEN 'Canadian Cohort (n=2,774)'
        ELSE 'Other'
    END AS methodology_badge,
    RANK() OVER (ORDER BY value_pct DESC) AS pct_rank_within_table
FROM youth_prevalence_benchmarks
WHERE study_id IN ('sagoe_2014_global', 'yrbs_pmc9762502', 'canada_pmc10571510')
  AND metric_name LIKE 'Lifetime AAS%'
ORDER BY value_pct DESC;

-- 3. Practice Risk-Tier Distribution (Softmaxxing vs Extreme Non-Drug vs Unregulated Drugs)
SELECT
    category,
    COUNT(*) AS practice_count,
    ROUND(AVG(risk_tier), 2) AS avg_risk_tier,
    MIN(risk_tier) AS min_tier,
    MAX(risk_tier) AS max_tier,
    SUM(CASE WHEN risk_tier >= 4 THEN 1 ELSE 0 END) AS high_or_severe_count,
    ROUND(
        100.0 * SUM(CASE WHEN risk_tier >= 4 THEN 1 ELSE 0 END) / COUNT(*),
        1
    ) AS pct_high_or_severe
FROM substance_risk_matrix
GROUP BY category
ORDER BY avg_risk_tier DESC;

-- 4. High-Risk Substances (Tier 4-5) by Primary Organ System Impact
SELECT
    organ_system,
    COUNT(*) AS substance_count,
    MAX(risk_tier) AS peak_risk_tier
FROM substance_risk_matrix
WHERE category = 'Unregulated / Off-Label Drugs'
  AND risk_tier >= 4
GROUP BY organ_system
ORDER BY substance_count DESC, peak_risk_tier DESC;
