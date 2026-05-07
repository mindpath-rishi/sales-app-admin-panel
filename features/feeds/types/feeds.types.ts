export type FeedItem = {
  _id?: string;
  date: number;
  userName: string;
  externalId?: string;
  feedsType: string;
  description: string;
  [key: string]: unknown;
};

export type FeedsListParams = {
  skip: number;
  limit: number;
};

export type CreateFeedPayload = {
  date: number;
  userName: string;
  externalId: string;
  feedsType: string;
  description: string;
};

export type FeedsPagedBody = {
  data: FeedItem[];
  totalCounts: number[];
};

export type FeedsListResponse = {
  status?: number;
  body: FeedsPagedBody[];
};
