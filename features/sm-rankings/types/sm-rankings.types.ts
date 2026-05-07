/** Raw row from GET /user/get/dashboard/ranking (userdata + name + rank). */
export type RawSmRankingRow = Record<string, unknown> & {
  _id?: string;
  customerCode?: string;
  name?: string;
  rank?: number | null;
};

export type PreparedSmRow = {
  /** Stable unique key for Table (avoids duplicate React keys when names collide). */
  rowKey: string;
  externalId: string;
  name: string;
  rank: number;
  ftdtotal: number;
  landingtotal: number;
  targettotal: number;
  achievetotal: number;
  balanceToDo: number;
  achievedPercentage: string;
  lmtdtotal: number;
  lymtdtotal: number;
  lmtdGrowthPercentage: string;
  lymtdGrowthPercentage: string;
  growth: number;
};

export type GrandTotals = {
  ftdtotal: number;
  landingtotal: number;
  targettotal: number;
  balanceToDo: number;
  achievetotal: number;
  achievedPercentage: number;
  lmtdtotal: number;
  lymtdtotal: number;
  lmtdGrowthPercentage: number;
  lymtdGrowthPercentage: number;
};

export type SmRankingSortColumn =
  | "rank"
  | "name"
  | "ftdtotal"
  | "landingtotal"
  | "targettotal"
  | "achievetotal"
  | "achievedPercentage"
  | "lmtdGrowthPercentage"
  | "lymtdGrowthPercentage";

export type SortDirection = "asc" | "desc";
