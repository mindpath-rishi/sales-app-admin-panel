import dayjs from "dayjs";
import type { FeedItem } from "@/features/feeds/types/feeds.types";

/** ~Angular DatePipe `'short'` */
export function formatFeedDate(date: number | string | undefined): string {
  if (date === undefined || date === null) return "";
  const n = typeof date === "string" ? Number(date) : date;
  if (Number.isNaN(n)) return String(date);
  return dayjs(n).format("M/D/YYYY, h:mm A");
}

export function truncateTitle(feedsType: string, max = 20): string {
  if (!feedsType) return "";
  if (feedsType.length <= max) return feedsType;
  return `${feedsType.slice(0, max)}...`;
}

export function truncateDescription(description: string, max = 30): string {
  if (!description) return "";
  if (description.length <= max) return description;
  return `${description.slice(0, max)}...`;
}

export type FeedRowView = FeedItem & {
  displayDate: string;
  sortTitle: string;
  sortDes: string;
};

export function toFeedRow(item: FeedItem): FeedRowView {
  return {
    ...item,
    displayDate: formatFeedDate(item.date),
    sortTitle: truncateTitle(String(item.feedsType ?? "")),
    sortDes: truncateDescription(String(item.description ?? "")),
  };
}
