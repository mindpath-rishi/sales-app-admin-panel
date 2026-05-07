"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { Button, Card, Input, Select, Table, message } from "antd";
import type { TableProps } from "antd";
import {
  getParentCategoryList,
  getChildCategoryList,
  type ParentCategoryItem,
  type ChildCategoryItem,
} from "@/features/category/services/category.service";
import {
  fetchProductStockExcel,
  fetchProductStockJson,
  type ProductStockItem,
} from "@/features/reports/services/productStock.service";
import { formatNumberUS2 } from "@/shared/utils/numberFormat";

export function ProductStockReportPageContent() {
  const [parentCategories, setParentCategories] = useState<ParentCategoryItem[]>([]);
  const [childCategories, setChildCategories] = useState<ChildCategoryItem[]>([]);

  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [childLoading, setChildLoading] = useState(false);

  const [selectedParentCategory, setSelectedParentCategory] = useState<string>("all");
  const [selectedChildCategory, setSelectedChildCategory] = useState<string>("all");

  const [searchInput, setSearchInput] = useState<string>("");
  const [searchKey, setSearchKey] = useState<string | undefined>(undefined);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [rows, setRows] = useState<ProductStockItem[]>([]);
  const [total, setTotal] = useState(0);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | string | undefined>(undefined);

  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [categoriesReady, setCategoriesReady] = useState(false);

  const downloadArrayBuffer = (data: ArrayBuffer, baseName: string) => {
    const file = new Blob([data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const fileURL = URL.createObjectURL(file);
    const anchorTag = document.createElement("a");
    anchorTag.href = fileURL;
    anchorTag.download = `${baseName}-${dayjs().format("D-MMMM-YYYY")}.xlsx`;
    anchorTag.click();
    URL.revokeObjectURL(fileURL);
  };

  const loadChildCategories = async (parentId: string) => {
    if (!parentId || parentId === "all") {
      setChildCategories([]);
      return;
    }

    try {
      setChildLoading(true);
      const res = await getChildCategoryList(parentId, {
        skip: 0,
        limit: 20,
        requestType: "dashboard",
      });

      const list = res?.body?.[0]?.data ?? [];
      setChildCategories(list);

      if (
        selectedChildCategory !== "all" &&
        !list.some((c) => String(c._id) === String(selectedChildCategory))
      ) {
        setSelectedChildCategory("all");
      }
    } catch {
      setChildCategories([]);
    } finally {
      setChildLoading(false);
    }
  };

  const loadInventory = async () => {
    setLoading(true);
    try {
      const skip = page === 1 ? "0" : String((page - 1) * pageSize);
      const limit = String(pageSize);

      const query = {
        skip,
        limit,
        requestType: "dashboard" as const,
        search: searchKey,
        parentCategoryId: selectedParentCategory === "all" ? undefined : selectedParentCategory,
        childCategoryId: selectedChildCategory === "all" ? undefined : selectedChildCategory,
      };

      const cleanedQuery = Object.fromEntries(
        Object.entries(query).filter(([, v]) => v !== undefined),
      ) as typeof query;

      const res = await fetchProductStockJson(cleanedQuery);
      setRows(res.rows);
      setTotal(res.total);
      setLastUpdatedAt(res.lastUpdatedAt);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setCategoriesLoading(true);
        const res = await getParentCategoryList({ skip: 0, limit: 100, requestType: "dashboard" });
        const list = res?.body?.[0]?.data ?? [];
        if (!mounted) return;
        setParentCategories(list);
      } catch {
        if (!mounted) return;
        setParentCategories([]);
      } finally {
        if (mounted) setCategoriesReady(true);
        setCategoriesLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!categoriesReady) return;
    loadInventory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoriesReady, page, pageSize, selectedParentCategory, selectedChildCategory, searchKey]);

  const parentOptions = useMemo(
    () => [
      { value: "all", label: "All Category" },
      ...parentCategories.map((c) => ({ value: c._id, label: c.name })),
    ],
    [parentCategories],
  );

  const childOptions = useMemo(
    () => [
      { value: "all", label: "All Child Category" },
      ...childCategories.map((c) => ({ value: c._id, label: c.name })),
    ],
    [childCategories],
  );

  const storeDetails = useMemo(() => rows[0]?.inventoryDetails ?? [], [rows]);

  const columns: TableProps<ProductStockItem>["columns"] = useMemo(() => {
    const base = [
      { title: "Product Code", dataIndex: "productCode", key: "productCode" },
      { title: "Product Name", dataIndex: "name", key: "name" },
    ] as NonNullable<TableProps<ProductStockItem>["columns"]>;

    const dynamic = storeDetails.map((d, idx) => {
      const storeKey = d?.storeName ?? `Store ${idx + 1}`;
      const alias = typeof d?.storeAlias === "string" ? d.storeAlias.trim() : "";
      const title = alias || storeKey;
      return {
        title,
        key: `store-${storeKey}-${idx}`,
        align: "right" as const,
        render: (_: unknown, record: ProductStockItem) => {
          const details = record.inventoryDetails ?? [];
          const cell =
            details.find((x) => String(x.storeName ?? "") === String(storeKey)) ?? details[idx];
          const val = cell?.inventory ?? 0;
          return formatNumberUS2(val);
        },
      };
    });

    return [...base, ...dynamic];
  }, [storeDetails]);

  const handleExport = async () => {
    try {
      setExporting(true);

      const query = {
        skip: "0",
        limit: "5000",
        requestType: "dashboard" as const,
        responseType: "EXCEL" as const,
        search: searchKey,
        parentCategoryId:
          selectedParentCategory === "all" ? undefined : selectedParentCategory,
        childCategoryId: selectedChildCategory === "all" ? undefined : selectedChildCategory,
      };

      const cleanedQuery = Object.fromEntries(
        Object.entries(query).filter(([, v]) => v !== undefined),
      ) as typeof query;

      const buffer = await fetchProductStockExcel(cleanedQuery);
      downloadArrayBuffer(buffer, "PRODUCT-STOCK");
    } catch {
      message.error("Failed to export Excel.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text-primary)]">Product Stock</h1>
          {lastUpdatedAt && (
            <div className="mt-1 text-sm text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-muted)]">Last Updated:</span>{" "}
              {dayjs(lastUpdatedAt).isValid() ? dayjs(lastUpdatedAt).format("YYYY-MM-DD HH:mm") : String(lastUpdatedAt)}
            </div>
          )}
        </div>

        <Button
          onClick={handleExport}
          disabled={rows.length < 1 || exporting}
          loading={exporting}
        >
          Export
        </Button>
      </div>

      <Card
        className="border-[var(--border)] bg-[var(--surface)]"
        styles={{ body: { padding: 16 } }}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <Input.Search
              placeholder="Search product by Name or Code"
              value={searchInput}
              onChange={(e) => {
                const v = e.target.value;
                setSearchInput(v);
                if (v === "" && searchKey !== undefined) {
                  setPage(1);
                  setSearchKey(undefined);
                }
              }}
              onSearch={(v) => {
                setPage(1);
                setSearchKey(v.trim() ? v.trim() : undefined);
              }}
              allowClear
            />
          </div>

          <div className="md:col-span-3">
            <Select
              className="w-full"
              value={selectedParentCategory}
              onChange={(v) => {
                const next = String(v);
                setSelectedParentCategory(next);
                setSelectedChildCategory("all");
                setPage(1);
                loadChildCategories(next);
              }}
              options={parentOptions}
              loading={categoriesLoading}
            />
          </div>

          <div className="md:col-span-3">
            <Select
              className="w-full"
              value={selectedChildCategory}
              onChange={(v) => {
                setSelectedChildCategory(String(v));
                setPage(1);
              }}
              options={childOptions}
              loading={childLoading}
            />
          </div>

          <div className="md:col-span-1">
            <Select
              className="w-full"
              value={pageSize}
              onChange={(v) => {
                const next = Number(v);
                setPage(1);
                setPageSize(next);
              }}
              options={[
                { value: 10, label: "10" },
                { value: 20, label: "20" },
                { value: 50, label: "50" },
                { value: 100, label: "100" },
              ]}
            />
          </div>
        </div>
      </Card>

      <Card
        className="border-[var(--border)] bg-[var(--surface)]"
        styles={{ body: { padding: 0 } }}
      >
        <Table<ProductStockItem>
          rowKey={(r) => String(r.productCode ?? r.name ?? "")}
          columns={columns}
          dataSource={rows}
          loading={loading}
          pagination={{
            current: page,
            pageSize,
            total,
            onChange: (p, ps) => {
              setPage(p);
              if (ps !== pageSize) setPageSize(ps);
            },
          }}
          locale={{
            emptyText: loading ? "Data Loading..." : "No Data Available",
          }}
          scroll={{ x: "max-content" }}
        />
      </Card>
    </div>
  );
}
