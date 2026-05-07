"use client";

import { useState } from "react";
import { Button } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { RouteGuard } from "@/core/components/RouteGuard";
import { useAuth } from "@/core/hooks/useAuth";
import { toastService } from "@/core/services/toast.service";
import { FeedsLayout } from "@/features/feeds/components/FeedsLayout";
import { FeedsTable } from "@/features/feeds/components/FeedsTable";
import { AddFeedModal, ViewFeedModal } from "@/features/feeds/components/AddFeedModal";
import { useFeedsList } from "@/features/feeds/hooks/useFeedsList";
import type { FeedItem } from "@/features/feeds/types/feeds.types";

export default function FeedsPage() {
  const { user } = useAuth();
  const feeds = useFeedsList();
  const [addOpen, setAddOpen] = useState(false);
  const [viewFeed, setViewFeed] = useState<FeedItem | null>(null);

  const userName = user?.name ?? "";
  const externalId = user?.externalId ?? "";

  return (
    <RouteGuard>
      <FeedsLayout>
        <div className="space-y-4">
          {feeds.error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
              {feeds.error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">Feeds</h1>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setAddOpen(true)}
              disabled={!userName || !externalId}
            >
              Add Feeds
            </Button>
          </div>

          <FeedsTable
            dataSource={feeds.list}
            loading={feeds.loading}
            pagination={{
              current: feeds.page,
              pageSize: feeds.pageSize,
              total: feeds.total,
              onChange: (p) => feeds.setPage(p),
            }}
            onView={(row) => setViewFeed(row)}
          />
        </div>

        <AddFeedModal
          open={addOpen}
          userName={userName}
          externalId={externalId}
          onCancel={() => setAddOpen(false)}
          onSuccess={() => {
            setAddOpen(false);
            toastService.success("Feeds Successfully Created");
            feeds.refetch();
          }}
        />

        <ViewFeedModal open={!!viewFeed} feed={viewFeed} onClose={() => setViewFeed(null)} />
      </FeedsLayout>
    </RouteGuard>
  );
}
