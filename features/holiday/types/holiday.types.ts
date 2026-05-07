export type HolidayItem = {
  _id: string;
  title: string;
  date: string;
  month?: string;
  year?: string;
  [key: string]: unknown;
};

export type HolidayListParams = {
  skip: number;
  limit: number;
  month: string;
  search?: string;
};

type HolidayListBodySlice = {
  data: HolidayItem[];
  totalCounts: number[];
};

export type HolidayListResponse = {
  status?: number;
  body: HolidayListBodySlice[];
};

export type AddHolidayPayload = {
  title: string;
  date: string;
  month: string;
  year: string;
  createdAt: string;
  updatedAt: string;
};

export type UpdateHolidayPayload = {
  _id: string;
  title: string;
  date: string;
  month: string;
  year: string;
  updatedAt: string;
};
