export type MilkcollectorDashboardResponse = {
  status?: number;
  body?: {
    ftd?: { totalLiter?: number };
    day1?: { totalLiter?: number };
    day2?: { totalLiter?: number };
    mtd?: { totalLiter?: number };
  };
  message?: string;
};

export type CowItem = {
  _id?: string;
  cowId: string;
  cowName?: string;
};

export type CollectionCreatePayload = {
  collectionDate: string;
  cowId: string;
  createdAt: string;
  sessions: {
    AM: number;
    PM: number;
  };
  remark?: string;
  isOtherMilk?: boolean;
};

export type MilkCollectionMatrixCell = {
  AM?: number | string;
  PM?: number | string;
  Total?: number | string;
  AM_id?: string | null;
  PM_id?: string | null;
};

export type MilkCollectionFetchDataMatrix = Record<
  string,
  Record<string, MilkCollectionMatrixCell>
>;

export type MilkCollectionFetchResponse = {
  status?: number;
  body?: {
    data?: MilkCollectionFetchDataMatrix;
    totalCounts?: number;
    dateRange?: string[];
    calvedDownByCow?: Record<string, { calvedDay?: string; dim?: number | string }>;
  };
  message?: string;
};

export type MilkCollectionUpdatePayload = {
  _id: string;
  milkLiter: number;
};

export type OtherMilkCreatePayload = {
  collectionDate: string;
  createdAt: string;
  milkLiter: number;
  remark?: string;
  isOtherMilk?: boolean;
};

export type OtherMilkItem = {
  _id: string;
  collectionDate?: string;
  milkLiter?: number;
  remark?: string;
  [key: string]: unknown;
};

export type CalvedDownPayload = {
  cowId: string;
  date: string;
};

export type MilkSupplyCreatePayload = {
  milkInLtr: number;
  date: string;
  createdAt: string;
  updatedAt?: string;
};

export type MilkSupplyItem = {
  _id: string;
  milkInLtr?: number;
  date?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
};

export type MilkSupplyUpdatePayload = {
  milkInLtr?: number;
  date?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type CowProductionReportParams = {
  month: number;
  year: number;
  externalId?: string;
};
