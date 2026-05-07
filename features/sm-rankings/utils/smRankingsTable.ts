import type {
  GrandTotals,
  PreparedSmRow,
  RawSmRankingRow,
  SmRankingSortColumn,
  SortDirection,
} from "@/features/sm-rankings/types/sm-rankings.types";

function num(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** Match Angular: split spaces, lowercase (e.g. "Fluid Milk" -> "fluidmilk"). */
export function categoryKeyFromLabel(label: string): string {
  return label.split(/\s+/).join("").toLowerCase();
}

/**
 * One row per salesman: duplicate userdata docs (same customerCode) collapse to first occurrence.
 * Matches Angular behaviour when the API returns redundant copies.
 */
export function dedupeSmRankingRows(rows: RawSmRankingRow[]): RawSmRankingRow[] {
  const seen = new Set<string>();
  const out: RawSmRankingRow[] = [];
  for (const row of rows) {
    const code = String(row.customerCode ?? "").trim();
    if (code) {
      if (seen.has(code)) continue;
      seen.add(code);
      out.push(row);
      continue;
    }
    const id = row._id != null ? String(row._id) : "";
    if (id) {
      if (seen.has(id)) continue;
      seen.add(id);
      out.push(row);
      continue;
    }
    out.push(row);
  }
  return out;
}

export function prepareTableRows(
  salesmanRank: RawSmRankingRow[],
  selectedCategoryLabel: string,
): PreparedSmRow[] {
  const selectedValue = categoryKeyFromLabel(selectedCategoryLabel);

  let catRank: PreparedSmRow[] = salesmanRank.map((sm, index) => {
    const achievetotal = num(sm[`achieve${selectedValue}`]);
    const targettotal = num(sm[`target${selectedValue}`]);
    const ftdtotal = num(sm[`ftd${selectedValue}`]);
    const landingtotal = num(sm[`landing${selectedValue}`]);
    const lmtdtotal = num(sm[`lmtd${selectedValue}`]);
    const lymtdtotal = num(sm[`lymtd${selectedValue}`]);

    const achievedPercentage =
      targettotal > 0 ? ((achievetotal / targettotal) * 100).toFixed(2) : "0";

    const balanceToDo = targettotal > achievetotal ? targettotal - achievetotal : 0;

    const lmtdGrowthPercentage =
      lmtdtotal > 0 ? (((achievetotal - lmtdtotal) / lmtdtotal) * 100).toFixed(2) : "0";

    const lymtdGrowthPercentage =
      lymtdtotal > 0 ? (((achievetotal - lymtdtotal) / lymtdtotal) * 100).toFixed(2) : "0";

    const nameRaw = typeof sm.name === "string" ? sm.name : "";
    const idPart = sm._id != null ? String(sm._id) : "";
    const codePart = String(sm.customerCode ?? "").trim();
    const rowKey = idPart || codePart || `row-${index}`;
    return {
      rowKey,
      externalId: String(sm.customerCode ?? ""),
      name: nameRaw ? nameRaw.toUpperCase() : "",
      rank: num(sm.rank),
      ftdtotal,
      landingtotal,
      targettotal,
      achievetotal,
      balanceToDo,
      achievedPercentage,
      lmtdtotal,
      lymtdtotal,
      lmtdGrowthPercentage,
      lymtdGrowthPercentage,
      growth: Number(lymtdGrowthPercentage),
    };
  });

  catRank.sort((a, b) => b.growth - a.growth);
  let rank = 0;
  let lastGrowth: number | null = null;

  catRank = catRank.map((sm) => {
    if (sm.growth !== lastGrowth) {
      rank += 1;
    }
    lastGrowth = sm.growth;
    return { ...sm, rank };
  });

  return catRank;
}

export function applyFiltersAndSort(
  originalFilteredData: PreparedSmRow[],
  searchTerm: string,
  sortColumn: SmRankingSortColumn,
  sortDirection: SortDirection,
): PreparedSmRow[] {
  let data = [...originalFilteredData];

  if (searchTerm.trim()) {
    const searchLower = searchTerm.toLowerCase().trim();
    data = data.filter((sm) => sm.name && sm.name.toLowerCase().includes(searchLower));
  }

  data.sort((a, b) => {
    let aVal: number | string;
    let bVal: number | string;

    switch (sortColumn) {
      case "rank":
        aVal = Number(a.rank || 0);
        bVal = Number(b.rank || 0);
        break;
      case "name":
        aVal = (a.name || "").toLowerCase();
        bVal = (b.name || "").toLowerCase();
        break;
      case "achievedPercentage":
        aVal = Number(a.achievedPercentage || 0);
        bVal = Number(b.achievedPercentage || 0);
        break;
      case "lmtdGrowthPercentage":
        aVal = Number(a.lmtdGrowthPercentage || 0);
        bVal = Number(b.lmtdGrowthPercentage || 0);
        break;
      case "lymtdGrowthPercentage":
        aVal = Number(a.lymtdGrowthPercentage || 0);
        bVal = Number(b.lymtdGrowthPercentage || 0);
        break;
      case "achievetotal":
        aVal = Number(a.achievetotal || 0);
        bVal = Number(b.achievetotal || 0);
        break;
      case "targettotal":
        aVal = Number(a.targettotal || 0);
        bVal = Number(b.targettotal || 0);
        break;
      case "landingtotal":
        aVal = Number(a.landingtotal || 0);
        bVal = Number(b.landingtotal || 0);
        break;
      case "ftdtotal":
        aVal = Number(a.ftdtotal || 0);
        bVal = Number(b.ftdtotal || 0);
        break;
      default:
        aVal = (a as unknown as Record<string, number | string>)[sortColumn] ?? 0;
        bVal = (b as unknown as Record<string, number | string>)[sortColumn] ?? 0;
    }

    if (typeof aVal === "string" && typeof bVal === "string") {
      return sortDirection === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortDirection === "asc"
      ? (aVal as number) - (bVal as number)
      : (bVal as number) - (aVal as number);
  });

  return data;
}

export function computeGrandTotals(filteredSmData: PreparedSmRow[]): GrandTotals {
  if (!filteredSmData.length) {
    return {
      ftdtotal: 0,
      landingtotal: 0,
      targettotal: 0,
      balanceToDo: 0,
      achievetotal: 0,
      achievedPercentage: 0,
      lmtdtotal: 0,
      lymtdtotal: 0,
      lmtdGrowthPercentage: 0,
      lymtdGrowthPercentage: 0,
    };
  }

  const ftdtotal = filteredSmData.reduce((sum, sm) => sum + Number(sm.ftdtotal || 0), 0);
  const landingtotal = filteredSmData.reduce((sum, sm) => sum + Number(sm.landingtotal || 0), 0);
  const targettotal = filteredSmData.reduce((sum, sm) => sum + Number(sm.targettotal || 0), 0);
  const balanceToDo = filteredSmData.reduce((sum, sm) => sum + Number(sm.balanceToDo || 0), 0);
  const achievetotal = filteredSmData.reduce((sum, sm) => sum + Number(sm.achievetotal || 0), 0);
  const lmtdtotal = filteredSmData.reduce((sum, sm) => sum + Number(sm.lmtdtotal || 0), 0);
  const lymtdtotal = filteredSmData.reduce((sum, sm) => sum + Number(sm.lymtdtotal || 0), 0);

  const achievedPercentage = targettotal > 0 ? (achievetotal / targettotal) * 100 : 0;
  const lmtdGrowthPercentage =
    lmtdtotal > 0 ? ((achievetotal - lmtdtotal) / lmtdtotal) * 100 : 0;
  const lymtdGrowthPercentage =
    lymtdtotal > 0 ? ((achievetotal - lymtdtotal) / lymtdtotal) * 100 : 0;

  return {
    ftdtotal,
    landingtotal,
    targettotal,
    balanceToDo,
    achievetotal,
    achievedPercentage,
    lmtdtotal,
    lymtdtotal,
    lmtdGrowthPercentage,
    lymtdGrowthPercentage,
  };
}

function formatNumberForCSV(value: number | string): string {
  const numValue = Number(value) || 0;
  return numValue.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatPercentageForCSV(value: number | string): string {
  const numValue = Number(value) || 0;
  return (
    numValue.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + "%"
  );
}

/** Download CSV in the browser (Angular exportToCSV parity). */
export function downloadSmRankingsCsv(
  filteredSmData: PreparedSmRow[],
  grandTotals: GrandTotals,
  selectedCategoryLabel: string,
): void {
  if (!filteredSmData.length) return;

  const headers = [
    "Rank",
    "Name",
    "FTD",
    "Landing",
    "Target",
    "Balance",
    "MTD",
    "Ach %",
    "LMTD",
    "LMTD %",
    "LYMTD",
    "LYMTD %",
  ];
  const rows = filteredSmData.map((sm) => [
    String(sm.rank ?? ""),
    sm.name || "",
    formatNumberForCSV(sm.ftdtotal),
    formatNumberForCSV(sm.landingtotal),
    formatNumberForCSV(sm.targettotal),
    formatNumberForCSV(sm.balanceToDo),
    formatNumberForCSV(sm.achievetotal),
    formatPercentageForCSV(sm.achievedPercentage),
    formatNumberForCSV(sm.lmtdtotal),
    formatPercentageForCSV(sm.lmtdGrowthPercentage),
    formatNumberForCSV(sm.lymtdtotal),
    formatPercentageForCSV(sm.lymtdGrowthPercentage),
  ]);

  const grandTotalRow = [
    "Grand Total",
    "",
    formatNumberForCSV(grandTotals.ftdtotal),
    formatNumberForCSV(grandTotals.landingtotal),
    formatNumberForCSV(grandTotals.targettotal),
    formatNumberForCSV(grandTotals.balanceToDo),
    formatNumberForCSV(grandTotals.achievetotal),
    formatPercentageForCSV(grandTotals.achievedPercentage),
    formatNumberForCSV(grandTotals.lmtdtotal),
    formatPercentageForCSV(grandTotals.lmtdGrowthPercentage),
    formatNumberForCSV(grandTotals.lymtdtotal),
    formatPercentageForCSV(grandTotals.lymtdGrowthPercentage),
  ];

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    grandTotalRow.map((cell) => `"${cell}"`).join(","),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().split("T")[0];
  const category = selectedCategoryLabel.replace(/\s+/g, "-");
  link.setAttribute("href", url);
  link.setAttribute("download", `SM-Rankings-${category}-${date}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
