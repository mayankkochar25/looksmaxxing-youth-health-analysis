"""
Verification & summary metrics generator for Looksmaxxing & Youth Health Analysis.
Reads all CSV files in ./data/, validates missing values and duplicates,
computes clean summary metrics, and writes ./data/summary_metrics.json with
strict JSON validation (allow_nan=False).
"""
import csv
import json
import math
from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"


def clean_value(v):
    if v is None:
        return None
    if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
        return None
    return v


def read_csv_rows(path: Path):
    with path.open("r", encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def main():
    risk_rows = read_csv_rows(DATA_DIR / "substance_risk_matrix.csv")
    prev_rows = read_csv_rows(DATA_DIR / "youth_prevalence_benchmarks.csv")
    incident_rows = read_csv_rows(DATA_DIR / "documented_incidents_2026.csv")
    creator_rows = read_csv_rows(DATA_DIR / "creator_ecosystem.csv")

    # Convert numeric fields safely
    for r in risk_rows:
        r["risk_tier"] = int(r["risk_tier"]) if r.get("risk_tier") else None
    for r in prev_rows:
        r["sample_size"] = int(r["sample_size"]) if r.get("sample_size") else 0
        r["value_pct"] = float(r["value_pct"]) if r.get("value_pct") else None

    # Data quality checks
    quality_checks = {
        "substance_rows": len(risk_rows),
        "prevalence_rows": len(prev_rows),
        "incident_rows": len(incident_rows),
        "creator_rows": len(creator_rows),
        "duplicate_practices": len(risk_rows) - len({r["practice"] for r in risk_rows}),
        "missing_risk_tiers": sum(1 for r in risk_rows if r["risk_tier"] is None),
        "missing_prevalence_pct": sum(1 for r in prev_rows if r["value_pct"] is None),
    }

    # Category summary
    by_cat = {}
    for cat in ["Softmaxxing", "Extreme Non-Drug", "Unregulated / Off-Label Drugs"]:
        subset = [r for r in risk_rows if r["category"] == cat]
        tiers = [r["risk_tier"] for r in subset if r["risk_tier"] is not None]
        by_cat[cat] = {
            "count": len(subset),
            "avg_risk_tier": round(sum(tiers) / len(tiers), 2) if tiers else None,
            "high_risk_count": sum(1 for t in tiers if t >= 4),
        }

    # Organ system counts (tier >= 4 drugs)
    organ_counts = Counter(
        r["organ_system"]
        for r in risk_rows
        if r["category"] == "Unregulated / Off-Label Drugs" and (r["risk_tier"] or 0) >= 4
    )

    summary = {
        "generated_by": "analysis.py",
        "quality_checks": quality_checks,
        "headline_metrics": {
            "ukad_lifetime_sarms_pct": 33.0,
            "ukad_parents_no_confidence_pct": 43.0,
            "sagoe_global_male_aas_pct": 6.4,
            "erdafitinib_bone_damage_window": "3-9 mo",
        },
        "risk_by_category": by_cat,
        "high_risk_organ_systems": dict(organ_counts.most_common()),
        "substance_risk_matrix": risk_rows,
        "youth_prevalence_benchmarks": prev_rows,
        "documented_incidents_2026": incident_rows,
        "creator_ecosystem": creator_rows,
    }

    out_path = DATA_DIR / "summary_metrics.json"
    with out_path.open("w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False, allow_nan=False)

    # Round-trip parse verification
    parsed = json.loads(out_path.read_text(encoding="utf-8"))
    assert parsed["quality_checks"]["substance_rows"] == len(risk_rows)
    print(f"OK: wrote and verified {out_path} ({out_path.stat().st_size} bytes)")
    print("Quality checks:", json.dumps(quality_checks))


if __name__ == "__main__":
    main()
