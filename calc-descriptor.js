'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "dk-forskerordning",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "DK",
    "jurisdiction": "DK-National",
    "taxYear": "2025-2026",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Skattestyrelsen (Danish Tax Agency)",
    "officialUrl": "https://skat.dk/erhverv/ansatte-og-loen/udland/forskerskatteordningen",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Copenhagen",
    "sources": [
      "Skattestyrelsen (Skat.dk) — Forskerskatteordningen (Kildeskatteloven §§ 48 E–F: 8% AM-bidrag + 27% flat A-skat = 32.84%, max 84 months, 2026 min DKK 65,400/mo, 2025 min DKK 78,000/mo)",
      "Retsinformation (Skatteministeriet) — Kildeskatteloven §§ 48 E–F & 2025/2026 ordinary progressive tax rates (Bundskat, Mellemskat, Topskat, Toptopskat, skråt skatteloft)"
    ],
    "exclusions": [
      "Excludes mandatory ATP deductions, voluntary pension contributions, capital income, and deductions beyond Personfradrag and Beskæftigelsesfradrag",
      "Does not model individual residency eligibility, prior 10-year tax history, or employer approval decisions"
    ],
    "assumptions": [
      "Gross monthly cash salary in DKK after ATP and before 8% AM-bidrag",
      "Municipal tax (Kommuneskat) modeled within 20.00%–30.00% (national average 25.07%); optional church tax (Kirkeskat) uses ~0.87% average",
      "All calculations operate in exact integer øre (1 DKK = 100 øre) with HALF_UP rounding"
    ]
  },
  "ruleSets": [
    {
      "id": "dk-forsker-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "dk2025"
    },
    {
      "id": "dk-forsker-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "dk2026"
    }
  ],
  "format": {
    "currency": "DKK",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "monthlyGrossDkk",
      "type": "money",
      "min": "0",
      "max": "200000000",
      "default": "85000",
      "allowGrouping": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "track",
      "type": "enum",
      "options": [
        "high_earner",
        "researcher"
      ],
      "default": "high_earner",
      "privacy": "public",
      "required": true
    },
    {
      "id": "durationMonths",
      "type": "integer",
      "min": "1",
      "max": "84",
      "default": "84",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "kommunePct",
      "type": "decimal",
      "scale": 2,
      "min": "2000",
      "max": "3000",
      "default": "25.07",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "includeChurch",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "floor-2026-65400",
      "kind": "synthetic",
      "values": {
        "monthlyGrossDkk": "65400",
        "track": "high_earner",
        "durationMonths": "84",
        "kommunePct": "25.07",
        "includeChurch": false
      }
    },
    {
      "id": "senior-cph-115000",
      "kind": "synthetic",
      "values": {
        "monthlyGrossDkk": "115000",
        "track": "high_earner",
        "durationMonths": "84",
        "kommunePct": "23.5",
        "includeChurch": false
      }
    },
    {
      "id": "researcher-50000",
      "kind": "synthetic",
      "values": {
        "monthlyGrossDkk": "50000",
        "track": "researcher",
        "durationMonths": "84",
        "kommunePct": "25.07",
        "includeChurch": false
      }
    }
  ],
  "params": {
    "dk2025": {
      "maxMonthlyOre": "200000000",
      "minKommuneBp": "2000",
      "maxKommuneBp": "3000",
      "thresholdMonthlyOre": "7800000",
      "amRateBp": "800",
      "forskerARateBp": "2700",
      "kirkeAvgBp": "87",
      "personfradragOre": "5160000",
      "beskRateBp": "1230",
      "beskCapOre": "5560000",
      "bundRateBp": "1201",
      "mellemThresholdOre": "0",
      "mellemRateBp": "0",
      "mellemCeilingBp": "5207",
      "topThresholdOre": "61180000",
      "topRateBp": "1500",
      "topTopThresholdOre": "0",
      "topTopRateBp": "0",
      "ceilingBp": "5207"
    },
    "dk2026": {
      "maxMonthlyOre": "200000000",
      "minKommuneBp": "2000",
      "maxKommuneBp": "3000",
      "thresholdMonthlyOre": "6540000",
      "amRateBp": "800",
      "forskerARateBp": "2700",
      "kirkeAvgBp": "87",
      "personfradragOre": "5410000",
      "beskRateBp": "1275",
      "beskCapOre": "6330000",
      "bundRateBp": "1201",
      "mellemThresholdOre": "64120000",
      "mellemRateBp": "750",
      "mellemCeilingBp": "4457",
      "topThresholdOre": "77790000",
      "topRateBp": "750",
      "topTopThresholdOre": "259270000",
      "topTopRateBp": "500",
      "ceilingBp": "5207"
    }
  },
  "nodes": [
    {
      "id": "checkedMonthlyGrossOre",
      "op": "round.clamp",
      "args": [
        "$in.monthlyGrossDkk"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMonthlyOre"
    },
    {
      "id": "checkedDurationMonths",
      "op": "round.clamp",
      "args": [
        "$in.durationMonths"
      ],
      "hardMin": {
        "int": "1"
      },
      "hardMax": {
        "int": "84"
      }
    },
    {
      "id": "checkedKommuneBp",
      "op": "round.clamp",
      "args": [
        "$in.kommunePct"
      ],
      "hardMin": "$p.minKommuneBp",
      "hardMax": "$p.maxKommuneBp"
    },
    {
      "id": "isPhdExempt",
      "op": "logic.eq",
      "args": [
        "$in.track",
        {
          "literal": "researcher"
        }
      ]
    },
    {
      "id": "meetsSalaryThreshold",
      "op": "logic.gte",
      "args": [
        "$n.checkedMonthlyGrossOre",
        "$p.thresholdMonthlyOre"
      ]
    },
    {
      "id": "eligible",
      "op": "logic.or",
      "args": [
        "$n.isPhdExempt",
        "$n.meetsSalaryThreshold"
      ]
    },
    {
      "id": "rawShortfallOre",
      "op": "math.sub",
      "args": [
        "$p.thresholdMonthlyOre",
        "$n.checkedMonthlyGrossOre"
      ]
    },
    {
      "id": "shortfallMonthlyOre",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawShortfallOre"
      ]
    },
    {
      "id": "fMonthlyAmOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedMonthlyGrossOre",
        "$p.amRateBp",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fMonthlyAfterAmOre",
      "op": "math.sub",
      "args": [
        "$n.checkedMonthlyGrossOre",
        "$n.fMonthlyAmOre"
      ]
    },
    {
      "id": "fMonthlyFlatTaxOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.fMonthlyAfterAmOre",
        "$p.forskerARateBp",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fMonthlyTotalTaxOre",
      "op": "math.add",
      "args": [
        "$n.fMonthlyAmOre",
        "$n.fMonthlyFlatTaxOre"
      ]
    },
    {
      "id": "fMonthlyNetOre",
      "op": "math.sub",
      "args": [
        "$n.checkedMonthlyGrossOre",
        "$n.fMonthlyTotalTaxOre"
      ]
    },
    {
      "id": "fTotalTaxDurationOre",
      "op": "math.mul",
      "args": [
        "$n.fMonthlyTotalTaxOre",
        "$n.checkedDurationMonths"
      ]
    },
    {
      "id": "fTotalNetDurationOre",
      "op": "math.mul",
      "args": [
        "$n.fMonthlyNetOre",
        "$n.checkedDurationMonths"
      ]
    },
    {
      "id": "annualGrossOre",
      "op": "math.mul",
      "args": [
        "$n.checkedMonthlyGrossOre",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "fAnnualAmOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualGrossOre",
        "$p.amRateBp",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fAnnualAfterAmOre",
      "op": "math.sub",
      "args": [
        "$n.annualGrossOre",
        "$n.fAnnualAmOre"
      ]
    },
    {
      "id": "fAnnualFlatTaxOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.fAnnualAfterAmOre",
        "$p.forskerARateBp",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "fAnnualTotalTaxOre",
      "op": "math.add",
      "args": [
        "$n.fAnnualAmOre",
        "$n.fAnnualFlatTaxOre"
      ]
    },
    {
      "id": "fAnnualNetOre",
      "op": "math.sub",
      "args": [
        "$n.annualGrossOre",
        "$n.fAnnualTotalTaxOre"
      ]
    },
    {
      "id": "fMonthlyNetAvgOre",
      "op": "math.divRound",
      "args": [
        "$n.fAnnualNetOre",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oBeskRawOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualGrossOre",
        "$p.beskRateBp",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oBeskFradragOre",
      "op": "math.min",
      "args": [
        "$p.beskCapOre",
        "$n.oBeskRawOre"
      ]
    },
    {
      "id": "oBundBaseRawOre",
      "op": "math.sub",
      "args": [
        "$n.fAnnualAfterAmOre",
        "$p.personfradragOre"
      ]
    },
    {
      "id": "oBundBaseOre",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oBundBaseRawOre"
      ]
    },
    {
      "id": "oBundSkatOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.oBundBaseOre",
        "$p.bundRateBp",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oTaxableBaseRawOre",
      "op": "math.sub",
      "args": [
        "$n.oBundBaseRawOre",
        "$n.oBeskFradragOre"
      ]
    },
    {
      "id": "oTaxableBaseOre",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oTaxableBaseRawOre"
      ]
    },
    {
      "id": "oKommuneSkatOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.oTaxableBaseOre",
        "$n.checkedKommuneBp",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oKirkeBp",
      "op": "logic.if",
      "args": [
        "$in.includeChurch",
        "$p.kirkeAvgBp",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "oKirkeSkatOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.oTaxableBaseOre",
        "$n.oKirkeBp",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "mellemCeilRemBp",
      "op": "math.sub",
      "args": [
        "$p.mellemCeilingBp",
        "$p.bundRateBp"
      ]
    },
    {
      "id": "mellemAvailBp",
      "op": "math.sub",
      "args": [
        "$n.mellemCeilRemBp",
        "$n.checkedKommuneBp"
      ]
    },
    {
      "id": "mellemCappedRawBp",
      "op": "math.min",
      "args": [
        "$p.mellemRateBp",
        "$n.mellemAvailBp"
      ]
    },
    {
      "id": "mellemCapBp",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.mellemCappedRawBp"
      ]
    },
    {
      "id": "oMellemBaseRawOre",
      "op": "math.sub",
      "args": [
        "$n.fAnnualAfterAmOre",
        "$p.mellemThresholdOre"
      ]
    },
    {
      "id": "oMellemBaseOre",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oMellemBaseRawOre"
      ]
    },
    {
      "id": "oMellemSkatOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.oMellemBaseOre",
        "$n.mellemCapBp",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "usedBundMellemBp",
      "op": "math.add",
      "args": [
        "$p.bundRateBp",
        "$n.mellemCapBp"
      ]
    },
    {
      "id": "usedStateKommuneBp",
      "op": "math.add",
      "args": [
        "$n.usedBundMellemBp",
        "$n.checkedKommuneBp"
      ]
    },
    {
      "id": "topAvailBp",
      "op": "math.sub",
      "args": [
        "$p.ceilingBp",
        "$n.usedStateKommuneBp"
      ]
    },
    {
      "id": "topCappedRawBp",
      "op": "math.min",
      "args": [
        "$p.topRateBp",
        "$n.topAvailBp"
      ]
    },
    {
      "id": "topCapBp",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.topCappedRawBp"
      ]
    },
    {
      "id": "oTopBaseRawOre",
      "op": "math.sub",
      "args": [
        "$n.fAnnualAfterAmOre",
        "$p.topThresholdOre"
      ]
    },
    {
      "id": "oTopBaseOre",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oTopBaseRawOre"
      ]
    },
    {
      "id": "oTopSkatOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.oTopBaseOre",
        "$n.topCapBp",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oTopTopBaseRawOre",
      "op": "math.sub",
      "args": [
        "$n.fAnnualAfterAmOre",
        "$p.topTopThresholdOre"
      ]
    },
    {
      "id": "oTopTopBaseOre",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oTopTopBaseRawOre"
      ]
    },
    {
      "id": "oTopTopSkatOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.oTopTopBaseOre",
        "$p.topTopRateBp",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "oStateSub1Ore",
      "op": "math.add",
      "args": [
        "$n.oBundSkatOre",
        "$n.oMellemSkatOre"
      ]
    },
    {
      "id": "oStateSub2Ore",
      "op": "math.add",
      "args": [
        "$n.oStateSub1Ore",
        "$n.oTopSkatOre"
      ]
    },
    {
      "id": "oStateTaxOre",
      "op": "math.add",
      "args": [
        "$n.oStateSub2Ore",
        "$n.oTopTopSkatOre"
      ]
    },
    {
      "id": "oTotalSub1Ore",
      "op": "math.add",
      "args": [
        "$n.fAnnualAmOre",
        "$n.oStateTaxOre"
      ]
    },
    {
      "id": "oTotalSub2Ore",
      "op": "math.add",
      "args": [
        "$n.oTotalSub1Ore",
        "$n.oKommuneSkatOre"
      ]
    },
    {
      "id": "oTotalTaxOre",
      "op": "math.add",
      "args": [
        "$n.oTotalSub2Ore",
        "$n.oKirkeSkatOre"
      ]
    },
    {
      "id": "oAnnualNetRawOre",
      "op": "math.sub",
      "args": [
        "$n.annualGrossOre",
        "$n.oTotalTaxOre"
      ]
    },
    {
      "id": "oAnnualNetOre",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.oAnnualNetRawOre"
      ]
    },
    {
      "id": "oMonthlyNetAvgOre",
      "op": "math.divRound",
      "args": [
        "$n.oAnnualNetOre",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "annualSavingsOre",
      "op": "math.sub",
      "args": [
        "$n.fAnnualNetOre",
        "$n.oAnnualNetOre"
      ]
    },
    {
      "id": "monthlySavingsOre",
      "op": "math.divRound",
      "args": [
        "$n.annualSavingsOre",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "cumulativeSavingsOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualSavingsOre",
        "$n.checkedDurationMonths",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "cumulativeForskerNetOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.fAnnualNetOre",
        "$n.checkedDurationMonths",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "cumulativeOrdinaryNetOre",
      "op": "math.mulDivRound",
      "args": [
        "$n.oAnnualNetOre",
        "$n.checkedDurationMonths",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "taxComparison",
      "op": "compare.cost",
      "args": [
        "$n.fAnnualTotalTaxOre",
        "$n.oTotalTaxOre"
      ],
      "planIds": [
        "forsker",
        "ordinary"
      ]
    }
  ],
  "outputs": [
    {
      "id": "checkedMonthlyGrossOre",
      "ref": "$n.checkedMonthlyGrossOre",
      "type": "money"
    },
    {
      "id": "checkedDurationMonths",
      "ref": "$n.checkedDurationMonths",
      "type": "integer",
      "unit": "months"
    },
    {
      "id": "checkedKommuneBp",
      "ref": "$n.checkedKommuneBp",
      "type": "integer",
      "unit": "bp"
    },
    {
      "id": "thresholdMonthlyOre",
      "ref": "$p.thresholdMonthlyOre",
      "type": "money"
    },
    {
      "id": "isPhdExempt",
      "ref": "$n.isPhdExempt",
      "type": "boolean"
    },
    {
      "id": "meetsSalaryThreshold",
      "ref": "$n.meetsSalaryThreshold",
      "type": "boolean"
    },
    {
      "id": "eligible",
      "ref": "$n.eligible",
      "type": "boolean"
    },
    {
      "id": "shortfallMonthlyOre",
      "ref": "$n.shortfallMonthlyOre",
      "type": "money"
    },
    {
      "id": "fMonthlyAmOre",
      "ref": "$n.fMonthlyAmOre",
      "type": "money"
    },
    {
      "id": "fMonthlyFlatTaxOre",
      "ref": "$n.fMonthlyFlatTaxOre",
      "type": "money"
    },
    {
      "id": "fMonthlyTotalTaxOre",
      "ref": "$n.fMonthlyTotalTaxOre",
      "type": "money"
    },
    {
      "id": "fMonthlyNetOre",
      "ref": "$n.fMonthlyNetOre",
      "type": "money"
    },
    {
      "id": "fTotalTaxDurationOre",
      "ref": "$n.fTotalTaxDurationOre",
      "type": "money"
    },
    {
      "id": "fTotalNetDurationOre",
      "ref": "$n.fTotalNetDurationOre",
      "type": "money"
    },
    {
      "id": "annualGrossOre",
      "ref": "$n.annualGrossOre",
      "type": "money"
    },
    {
      "id": "fAnnualAmOre",
      "ref": "$n.fAnnualAmOre",
      "type": "money"
    },
    {
      "id": "fAnnualAfterAmOre",
      "ref": "$n.fAnnualAfterAmOre",
      "type": "money"
    },
    {
      "id": "fAnnualFlatTaxOre",
      "ref": "$n.fAnnualFlatTaxOre",
      "type": "money"
    },
    {
      "id": "fAnnualTotalTaxOre",
      "ref": "$n.fAnnualTotalTaxOre",
      "type": "money"
    },
    {
      "id": "fAnnualNetOre",
      "ref": "$n.fAnnualNetOre",
      "type": "money"
    },
    {
      "id": "fMonthlyNetAvgOre",
      "ref": "$n.fMonthlyNetAvgOre",
      "type": "money"
    },
    {
      "id": "oPersonfradragOre",
      "ref": "$p.personfradragOre",
      "type": "money"
    },
    {
      "id": "oBeskFradragOre",
      "ref": "$n.oBeskFradragOre",
      "type": "money"
    },
    {
      "id": "oBundSkatOre",
      "ref": "$n.oBundSkatOre",
      "type": "money"
    },
    {
      "id": "mellemCapBp",
      "ref": "$n.mellemCapBp",
      "type": "integer",
      "unit": "bp"
    },
    {
      "id": "oMellemSkatOre",
      "ref": "$n.oMellemSkatOre",
      "type": "money"
    },
    {
      "id": "topCapBp",
      "ref": "$n.topCapBp",
      "type": "integer",
      "unit": "bp"
    },
    {
      "id": "oTopSkatOre",
      "ref": "$n.oTopSkatOre",
      "type": "money"
    },
    {
      "id": "oTopTopSkatOre",
      "ref": "$n.oTopTopSkatOre",
      "type": "money"
    },
    {
      "id": "oStateTaxOre",
      "ref": "$n.oStateTaxOre",
      "type": "money"
    },
    {
      "id": "oKommuneSkatOre",
      "ref": "$n.oKommuneSkatOre",
      "type": "money"
    },
    {
      "id": "oKirkeSkatOre",
      "ref": "$n.oKirkeSkatOre",
      "type": "money"
    },
    {
      "id": "oTotalTaxOre",
      "ref": "$n.oTotalTaxOre",
      "type": "money"
    },
    {
      "id": "oAnnualNetOre",
      "ref": "$n.oAnnualNetOre",
      "type": "money"
    },
    {
      "id": "oMonthlyNetAvgOre",
      "ref": "$n.oMonthlyNetAvgOre",
      "type": "money"
    },
    {
      "id": "annualSavingsOre",
      "ref": "$n.annualSavingsOre",
      "type": "money"
    },
    {
      "id": "monthlySavingsOre",
      "ref": "$n.monthlySavingsOre",
      "type": "money"
    },
    {
      "id": "cumulativeSavingsOre",
      "ref": "$n.cumulativeSavingsOre",
      "type": "money"
    },
    {
      "id": "cumulativeForskerNetOre",
      "ref": "$n.cumulativeForskerNetOre",
      "type": "money"
    },
    {
      "id": "cumulativeOrdinaryNetOre",
      "ref": "$n.cumulativeOrdinaryNetOre",
      "type": "money"
    },
    {
      "id": "taxComparison",
      "ref": "$n.taxComparison",
      "type": "comparison"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "monthlySavingsOre",
          "annualSavingsOre",
          "cumulativeSavingsOre",
          "eligible"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "chart"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "compare",
      "breakdown",
      "horizon"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "allowlist",
    "shareFields": [
      "monthlyGrossDkk",
      "track",
      "durationMonths",
      "kommunePct",
      "includeChurch"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "DK-LAW-SPEC-C1-2026-FLOOR-65400",
      "DK-LAW-SPEC-C2-2026-BELOW-60000",
      "DK-LAW-SPEC-C3-2026-HIGH-100000",
      "DK-LAW-SPEC-C4-2026-RESEARCHER-50000",
      "DK-LAW-SPEC-C5-2026-84M-80000",
      "DK-EDGE-2026-65399-ONE-KR-SHORT",
      "DK-EDGE-2025-77999-BELOW",
      "DK-EDGE-2025-78000-AT-FLOOR",
      "DK-2026-ORDINARY-SKATTELOFT-27PCT",
      "DK-2026-ORDINARY-TOPTOPSKAT-250K",
      "DK-2026-CHURCH-TAX-85K",
      "DK-2026-LOW-INCOME-ORDINARY-WINS-25K",
      "DK-2026-ZERO-SALARY",
      "DK-2025-ORDINARY-PERSONFRADRAG-85K",
      "DK-2026-ONE-MONTH-DURATION-80K",
      "DK-BUGFIX-2025-NEG-HALF-UP-25K"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "comparison",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
