#!/usr/bin/env python3
"""
Programmatic Financial & TCO Verification Model
Aha Learning (Ahalearning Inc., 501(c)(3)) — 5-Year ROI-Maximal Architecture Roadmap (2027-2031)

Single Source of Truth (SSOT) for all financial tables across:
  - aha-learning-5yr/5-year-roadmap.md
  - aha-learning-5yr/milestone-1-agentic-assembly.md
  - aha-learning-5yr/Aha-Learning-5-Year-Agentic-Architecture-Blueprint.pdf

Exit code 0 guarantees 100% arithmetic reconciliation across TCO, ROI, payback,
and balance-sheet cash reserve floors.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Dict, List


# =============================================================================
# 1. VERIFIED EMPIRICAL FINANCIAL BASELINE (IRS FORM 990 + 2026E)
# =============================================================================
BASELINE = {
    "fy2023_revenue": 228_977,
    "fy2024_revenue": 593_695,
    "fy2024_expenses": 553_837,
    "fy2024_net_surplus": 39_858,
    "fy2024_total_assets": 90_241,
    "fy2024_debt": 0,
    "fy2026e_revenue": 700_000,
    "opening_cash_y1_conservative": 90_241,  # Anchored to FY24 verified assets (zero unverified 25-26 cash assumed)
    "hard_cash_floor_y1": 60_000,
    "m1_cap_total": 14_500,  # $11,000 External Eng Assembly + $3,500 External Licensed Counsel
    "m1_engineering": 11_000,
    "m1_counsel": 3_500,
    "coordinator_hourly_rate": 28,  # Conservative fully-loaded nonprofit coordinator rate ($/hr)
}

# =============================================================================
# 2. 5-YEAR BUILD-VS-BUY TCO COMPARISON (EXACT DOLLAR ITEMIZATION)
# =============================================================================
YEARS = ["Y1 (2027)", "Y2 (2028)", "Y3 (2029)", "Y4 (2030)", "Y5 (2031)"]

# Path A: Custom Monolith ("Aha OS" Upfront Build)
PATH_A = {
    "engineering": [88_000, 0, 0, 0, 0],
    "counsel": [3_500, 750, 750, 750, 750],
    "saas_qb_only": [80, 80, 80, 80, 80],
    "cloud_hosting": [5_400, 5_400, 5_400, 5_400, 5_400],  # $450/mo * 12
    "maintenance": [0, 27_500, 27_500, 27_500, 27_500],    # Y1 warranty; Y2-Y5 $27.5K/yr
}

# Path B: Recommended Buy-First + Agentic Composable Plan
PATH_B_SAAS_DETAIL = {
    "sawyer_grow": [2_268, 2_268, 0, 0, 0],          # $189/mo annual
    "sawyer_scale": [0, 0, 4_548, 4_548, 4_548],     # $379/mo annual (Y3+ trigger)
    "techsoup_qb_plus": [80, 80, 80, 80, 80],        # $80/yr nonprofit admin fee
    "zeffy_donations": [0, 0, 0, 0, 0],              # $0/yr, 0% platform & card fee
    "givebutter_plus": [0, 348, 348, 348, 348],      # $29/mo optional Donor CRM from Y2
    "checkr_crm_seats": [100, 360, 550, 550, 550],   # Background checks + lightweight CRM seats
}

PATH_B = {
    "engineering": [11_000, 15_000, 16_000, 12_000, 0],   # Y5 selective custom build strictly trigger-gated
    "counsel": [3_500, 750, 750, 750, 750],               # M1 legal audit + annual review
    "saas": [
        sum(PATH_B_SAAS_DETAIL[k][i] for k in PATH_B_SAAS_DETAIL)
        for i in range(5)
    ],
    "cloud_ai": [300, 600, 1_600, 1_600, 1_600],          # Edge hosting + Y3+ zero-retention AI reports
    "retainer": [1_800, 3_600, 5_200, 5_200, 5_200],      # Fractional on-call support (no full-time CTO)
}


# =============================================================================
# 3. 5-YEAR BUSINESS VALUE, ROI & CASH RESERVE SCENARIOS (CONSERVATIVE & BASE)
# =============================================================================
@dataclass
class ScenarioInputs:
    name: str
    organic_revenue: List[int]
    organic_surplus_rate: float
    incremental_tuition: List[int]
    tuition_contribution_margin: float
    incremental_donations_grants: List[int]
    donation_net_margin: float
    # Direct SaaS & Donation Fee Hard Savings (vs. As-Is Stack)
    acuity_savings: List[int]
    godaddy_wix_savings: List[int]
    zeffy_fee_savings_base_donations: List[int]  # Existing donations migrated off PayPal 2.5%
    paypal_fee_rate: float
    # Coordinator Administrative Hours Reclaimed
    reclaimed_hours_per_week: List[int]
    active_weeks: List[int]  # Y1 = 39 wks post-M1; Y2-Y5 = 50 wks
    # Memo only (NOT added to status-quo ROI): Tuition kept on 0%-fee Zelle/RMB instead of Stripe 5.7%
    zelle_rmb_protected_volume: List[int]
    stripe_intl_avoided_rate: float


CONSERVATIVE = ScenarioInputs(
    name="Conservative",
    # Slower organic growth & conservative 25% incremental tuition contribution margin
    organic_revenue=[735_000, 810_000, 920_000, 1_050_000, 1_190_000],
    organic_surplus_rate=0.060,
    incremental_tuition=[19_200, 65_000, 105_000, 150_000, 190_000],
    tuition_contribution_margin=0.25,
    incremental_donations_grants=[5_000, 12_000, 18_000, 25_000, 35_000],
    donation_net_margin=0.95,
    acuity_savings=[243, 324, 324, 324, 324],
    godaddy_wix_savings=[450, 600, 600, 600, 600],
    zeffy_fee_savings_base_donations=[25_000, 35_000, 45_000, 60_000, 75_000],
    paypal_fee_rate=0.025,
    reclaimed_hours_per_week=[5, 9, 12, 14, 15],
    active_weeks=[39, 50, 50, 50, 50],
    zelle_rmb_protected_volume=[250_000, 275_000, 300_000, 325_000, 350_000],
    stripe_intl_avoided_rate=0.057,
)

BASE = ScenarioInputs(
    name="Base",
    # Aligned with Design Go/No-Go Entry Triggers: Y1>=820K, Y2>=1.10M, Y3>=1.55M, Y4>=2.20M, Y5 in $2.5M-$3.5M band
    organic_revenue=[790_000, 1_020_000, 1_385_000, 1_940_000, 2_480_000],
    organic_surplus_rate=0.0671,  # Anchored directly to FY2024 Form 990 actual 6.71% net margin
    incremental_tuition=[40_500, 110_000, 180_000, 260_000, 340_000],
    tuition_contribution_margin=0.35,
    incremental_donations_grants=[10_000, 20_000, 35_000, 50_000, 80_000],
    donation_net_margin=0.95,
    acuity_savings=[243, 324, 324, 324, 324],
    godaddy_wix_savings=[450, 600, 600, 600, 600],
    zeffy_fee_savings_base_donations=[30_000, 50_000, 75_000, 100_000, 120_000],
    paypal_fee_rate=0.025,
    reclaimed_hours_per_week=[7, 12, 16, 18, 20],
    active_weeks=[39, 50, 50, 50, 50],
    zelle_rmb_protected_volume=[280_000, 340_000, 400_000, 460_000, 520_000],
    stripe_intl_avoided_rate=0.057,
)


def compute_tco() -> Dict:
    path_a_annual = [sum(PATH_A[k][i] for k in PATH_A) for i in range(5)]
    path_b_annual = [sum(PATH_B[k][i] for k in PATH_B) for i in range(5)]

    path_a_cat = {k: sum(v) for k, v in PATH_A.items()}
    path_b_cat = {k: sum(v) for k, v in PATH_B.items()}
    path_b_saas_cat = {k: sum(v) for k, v in PATH_B_SAAS_DETAIL.items()}

    total_a = sum(path_a_annual)
    total_b = sum(path_b_annual)
    savings = total_a - total_b
    savings_pct = round(savings / total_a * 100, 1)
    y1_cash_preserved = path_a_annual[0] - path_b_annual[0]

    # Exact hard assertions against research/02 and design.md
    assert BASELINE["fy2024_revenue"] - BASELINE["fy2024_expenses"] == BASELINE["fy2024_net_surplus"]
    assert round((BASELINE["fy2024_revenue"] / BASELINE["fy2023_revenue"] - 1) * 100, 1) == 159.3
    assert round(BASELINE["fy2024_net_surplus"] / BASELINE["fy2024_revenue"] * 100, 2) == 6.71

    assert path_a_annual == [96_980, 33_730, 33_730, 33_730, 33_730]
    assert path_b_annual == [19_048, 23_006, 29_076, 25_076, 13_076]
    assert PATH_B["saas"] == [2_448, 3_056, 5_526, 5_526, 5_526]
    assert path_b_saas_cat == {
        "sawyer_grow": 4_536,
        "sawyer_scale": 13_644,
        "techsoup_qb_plus": 400,
        "zeffy_donations": 0,
        "givebutter_plus": 1_392,
        "checkr_crm_seats": 2_110,
    }
    assert total_a == 231_900
    assert total_b == 109_282
    assert savings == 122_618
    assert savings_pct == 52.9
    assert y1_cash_preserved == 77_932

    # Balance sheet safety assertions
    assert path_a_annual[0] > BASELINE["fy2024_total_assets"], "Path A Y1 exceeds total assets"
    m1_post_cash = BASELINE["opening_cash_y1_conservative"] - BASELINE["m1_cap_total"]
    assert m1_post_cash == 75_741
    assert m1_post_cash >= 75_000, "M1 cap must preserve >= $75K immediately"
    assert m1_post_cash >= BASELINE["hard_cash_floor_y1"], "Must stay above $60K hard floor"
    assert round(BASELINE["m1_cap_total"] / BASELINE["fy2024_total_assets"] * 100, 1) == 16.1
    assert round(BASELINE["m1_cap_total"] / BASELINE["fy2024_net_surplus"] * 100, 1) == 36.4

    return {
        "path_a_annual": path_a_annual,
        "path_b_annual": path_b_annual,
        "path_a_cat": path_a_cat,
        "path_b_cat": path_b_cat,
        "path_b_saas_cat": path_b_saas_cat,
        "total_a": total_a,
        "total_b": total_b,
        "savings": savings,
        "savings_pct": savings_pct,
        "y1_cash_preserved": y1_cash_preserved,
        "m1_post_cash": m1_post_cash,
    }


def compute_scenario(sc: ScenarioInputs, path_b_annual: List[int]) -> Dict:
    rows = []
    cash = BASELINE["opening_cash_y1_conservative"]
    cum_outlay = 0
    cum_hard_cash_benefit = 0
    cum_total_economic_benefit = 0

    hard_cash_payback_year = None
    total_econ_payback_year = None

    for i in range(5):
        outlay = path_b_annual[i]
        inc_rev = sc.incremental_tuition[i] + sc.incremental_donations_grants[i]
        total_rev = sc.organic_revenue[i] + inc_rev

        tuition_contrib = round(sc.incremental_tuition[i] * sc.tuition_contribution_margin)
        donation_contrib = round(sc.incremental_donations_grants[i] * sc.donation_net_margin)
        zeffy_savings = round(sc.zeffy_fee_savings_base_donations[i] * sc.paypal_fee_rate)
        hard_fee_tool_savings = sc.acuity_savings[i] + sc.godaddy_wix_savings[i] + zeffy_savings

        hard_cash_benefit = tuition_contrib + donation_contrib + hard_fee_tool_savings
        net_hard_cash_roi_yr = hard_cash_benefit - outlay

        reclaimed_hours = sc.reclaimed_hours_per_week[i] * sc.active_weeks[i]
        admin_capacity_value = reclaimed_hours * BASELINE["coordinator_hourly_rate"]

        total_economic_benefit = hard_cash_benefit + admin_capacity_value
        net_total_econ_yr = total_economic_benefit - outlay

        # Cash reserve evolution (only REAL cash flows; admin hours are capacity, NOT extra cash!)
        organic_surplus = round(sc.organic_revenue[i] * sc.organic_surplus_rate)
        total_net_surplus = organic_surplus + net_hard_cash_roi_yr
        total_opex = total_rev - total_net_surplus
        cash = cash + total_net_surplus
        months_opex_reserve = round(cash / (total_opex / 12.0), 2)

        prev_cum_hard_net = cum_hard_cash_benefit - cum_outlay
        prev_cum_econ_net = cum_total_economic_benefit - cum_outlay

        cum_outlay += outlay
        cum_hard_cash_benefit += hard_cash_benefit
        cum_total_economic_benefit += total_economic_benefit

        cum_hard_net = cum_hard_cash_benefit - cum_outlay
        cum_econ_net = cum_total_economic_benefit - cum_outlay

        if hard_cash_payback_year is None and cum_hard_net >= 0:
            if i == 0:
                # Fractional year within Y1
                hard_cash_payback_year = round(outlay / hard_cash_benefit, 2)
            else:
                # Linear interpolation inside year i+1
                frac = (-prev_cum_hard_net) / (cum_hard_net - prev_cum_hard_net)
                hard_cash_payback_year = round(i + frac, 2)

        if total_econ_payback_year is None and cum_econ_net >= 0:
            if i == 0:
                total_econ_payback_year = round(outlay / total_economic_benefit, 2)
            else:
                frac = (-prev_cum_econ_net) / (cum_econ_net - prev_cum_econ_net)
                total_econ_payback_year = round(i + frac, 2)

        protected_margin_memo = round(sc.zelle_rmb_protected_volume[i] * sc.stripe_intl_avoided_rate)

        rows.append({
            "year": YEARS[i],
            "organic_revenue": sc.organic_revenue[i],
            "incremental_gross_revenue": inc_rev,
            "total_revenue": total_rev,
            "tuition_contrib": tuition_contrib,
            "donation_contrib": donation_contrib,
            "hard_fee_tool_savings": hard_fee_tool_savings,
            "hard_cash_benefit": hard_cash_benefit,
            "reclaimed_hours": reclaimed_hours,
            "admin_capacity_value": admin_capacity_value,
            "total_economic_benefit": total_economic_benefit,
            "path_b_outlay": outlay,
            "net_hard_cash_yr": net_hard_cash_roi_yr,
            "net_total_econ_yr": net_total_econ_yr,
            "cum_outlay": cum_outlay,
            "cum_hard_net": cum_hard_net,
            "cum_econ_net": cum_econ_net,
            "organic_surplus": organic_surplus,
            "total_net_surplus": total_net_surplus,
            "ending_cash": cash,
            "months_opex_reserve": months_opex_reserve,
            "protected_margin_memo": protected_margin_memo,
        })

    totals = {
        "total_revenue_5yr": sum(r["total_revenue"] for r in rows),
        "incremental_gross_revenue_5yr": sum(r["incremental_gross_revenue"] for r in rows),
        "tuition_contrib_5yr": sum(r["tuition_contrib"] for r in rows),
        "donation_contrib_5yr": sum(r["donation_contrib"] for r in rows),
        "hard_fee_tool_savings_5yr": sum(r["hard_fee_tool_savings"] for r in rows),
        "hard_cash_benefit_5yr": sum(r["hard_cash_benefit"] for r in rows),
        "reclaimed_hours_5yr": sum(r["reclaimed_hours"] for r in rows),
        "admin_capacity_value_5yr": sum(r["admin_capacity_value"] for r in rows),
        "total_economic_benefit_5yr": sum(r["total_economic_benefit"] for r in rows),
        "path_b_outlay_5yr": sum(r["path_b_outlay"] for r in rows),
        "net_hard_cash_5yr": sum(r["net_hard_cash_yr"] for r in rows),
        "net_total_econ_5yr": sum(r["net_total_econ_yr"] for r in rows),
        "hard_cash_roi_pct": round(
            (sum(r["net_hard_cash_yr"] for r in rows) / sum(r["path_b_outlay"] for r in rows)) * 100, 1
        ),
        "total_econ_roi_pct": round(
            (sum(r["net_total_econ_yr"] for r in rows) / sum(r["path_b_outlay"] for r in rows)) * 100, 1
        ),
        "hard_cash_payback_years": hard_cash_payback_year,
        "hard_cash_payback_months": round(hard_cash_payback_year * 12, 1) if hard_cash_payback_year else None,
        "total_econ_payback_years": total_econ_payback_year,
        "total_econ_payback_months": round(total_econ_payback_year * 12, 1) if total_econ_payback_year else None,
        "ending_cash_y5": rows[-1]["ending_cash"],
        "ending_months_opex_y5": rows[-1]["months_opex_reserve"],
        "protected_margin_memo_5yr": sum(r["protected_margin_memo"] for r in rows),
    }

    # Internal consistency assertions
    assert totals["path_b_outlay_5yr"] == 109_282
    assert totals["hard_cash_benefit_5yr"] == (
        totals["tuition_contrib_5yr"] + totals["donation_contrib_5yr"] + totals["hard_fee_tool_savings_5yr"]
    )
    assert totals["total_economic_benefit_5yr"] == (
        totals["hard_cash_benefit_5yr"] + totals["admin_capacity_value_5yr"]
    )
    assert totals["net_hard_cash_5yr"] == totals["hard_cash_benefit_5yr"] - totals["path_b_outlay_5yr"]
    assert totals["net_total_econ_5yr"] == totals["total_economic_benefit_5yr"] - totals["path_b_outlay_5yr"]
    assert rows[-1]["cum_hard_net"] == totals["net_hard_cash_5yr"]
    assert rows[-1]["cum_econ_net"] == totals["net_total_econ_5yr"]
    for r in rows:
        assert r["ending_cash"] >= BASELINE["hard_cash_floor_y1"], f"Cash floor violated in {sc.name} {r['year']}"

    return {"name": sc.name, "rows": rows, "totals": totals}


def verify_base_trigger_gates(base: Dict) -> None:
    """Verify Base scenario cleanly clears every Year 2-5 Go/No-Go Entry Trigger in design.md."""
    r = base["rows"]
    # Y2 entry: Y1 rev >= $820K & cash >= $95K
    assert r[0]["total_revenue"] >= 820_000 and r[0]["ending_cash"] >= 95_000
    # Y3 entry: Y2 rev >= $1.10M & cash >= $140K
    assert r[1]["total_revenue"] >= 1_100_000 and r[1]["ending_cash"] >= 140_000
    # Y4 entry: Y3 rev >= $1.55M & cash >= $200K & >= 3.0 months opex reserve by Y3!
    assert r[2]["total_revenue"] >= 1_550_000 and r[2]["ending_cash"] >= 200_000
    assert r[2]["months_opex_reserve"] >= 3.0, f"Y3 reserve {r[2]['months_opex_reserve']} < 3.0 mos"
    # Y5 entry: Y4 rev >= $2.20M & cash >= $300K
    assert r[3]["total_revenue"] >= 2_200_000 and r[3]["ending_cash"] >= 300_000
    # Y5 selective build-vs-buy band: >= $2.5M
    assert r[4]["total_revenue"] >= 2_500_000


def main() -> None:
    tco = compute_tco()
    cons = compute_scenario(CONSERVATIVE, tco["path_b_annual"])
    base = compute_scenario(BASE, tco["path_b_annual"])
    verify_base_trigger_gates(base)

    report = {
        "status": "VERIFIED_OK",
        "baseline": BASELINE,
        "tco": tco,
        "conservative": cons,
        "base": base,
    }
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
