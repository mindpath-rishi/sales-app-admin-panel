"use client";

import { useCallback, useEffect, useState } from "react";
import { getOrderDetail, type OrderListItem } from "@/features/orders/services/order.service";

export type UseOrderDetailResult = {
  order: OrderListItem | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
};

export function useOrderDetail(orderId: string | null): UseOrderDetailResult {
  const [order, setOrder] = useState<OrderListItem | null>(null);
  const [loading, setLoading] = useState(!!orderId);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!orderId) {
      setOrder(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getOrderDetail(orderId);
      const first = res?.body?.[0];
      setOrder(first ?? null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load order";
      setError(msg);
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return { order, loading, error, refetch: fetchDetail };
}
