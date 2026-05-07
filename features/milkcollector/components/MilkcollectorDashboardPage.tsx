"use client";

import { Card, Typography, Button } from "antd";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/core/hooks/useAuth";
import { ROUTES } from "@/core/utils/constants";
import { getMilkcollectorDashboard } from "@/features/milkcollector/services/milkcollector.service";

type DashboardBody = {
  ftd?: { totalLiter?: number };
  day1?: { totalLiter?: number };
  day2?: { totalLiter?: number };
  mtd?: { totalLiter?: number };
};

function liters(v?: number) {
  return `${Number(v ?? 0).toFixed(2)} L`;
}

export function MilkcollectorDashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<DashboardBody>({});

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!user?.externalId) return;
      setLoading(true);
      try {
        const res = await getMilkcollectorDashboard(user.externalId);
        if (mounted) setData(res?.body ?? {});
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [user?.externalId]);

  return (
    <div className="space-y-4">
      <Typography.Title level={3} className="!mb-0">
        Milk Collector Dashboard
      </Typography.Title>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <Card loading={loading} title="FTD">
          <Typography.Text strong>{liters(data.ftd?.totalLiter)}</Typography.Text>
        </Card>
        <Card loading={loading} title="Day -1">
          <Typography.Text strong>{liters(data.day1?.totalLiter)}</Typography.Text>
        </Card>
        <Card loading={loading} title="Day -2">
          <Typography.Text strong>{liters(data.day2?.totalLiter)}</Typography.Text>
        </Card>
        <Card loading={loading} title="MTD">
          <Typography.Text strong>{liters(data.mtd?.totalLiter)}</Typography.Text>
        </Card>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="primary" onClick={() => router.push(ROUTES.milkcollectorCollectionCreate)}>
          Create Collection
        </Button>
        <Button onClick={() => router.push(ROUTES.milkcollectorCollectionView)}>View Collection</Button>
        <Button onClick={() => router.push(ROUTES.milkcollectorMilkSupply)}>Milk Supply</Button>
        <Button onClick={() => router.push(ROUTES.milkcollectorOtherMilk)}>Other Milk</Button>
        <Button onClick={() => router.push(ROUTES.milkcollectorCowProduction)}>Cow Production Report</Button>
      </div>
    </div>
  );
}
