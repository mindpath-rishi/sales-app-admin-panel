"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Card, Empty, Input, List, Space, Spin } from "antd";
import { DownloadOutlined } from "@ant-design/icons";
import { useAuth } from "@/core/hooks/useAuth";
import { toastService } from "@/core/services/toast.service";
import {
  downloadPriceListPdf,
  fetchCustomerCategories,
} from "@/features/reports/services/priceList.service";

const SEARCH_DEBOUNCE_MS = 1500;

function sanitizeFilenamePart(name: string): string {
  return name.replace(/\//g, "-");
}

function triggerPdfDownload(buffer: ArrayBuffer, categoryName: string) {
  const blob = new Blob([buffer], { type: "application/pdf" });
  const safe = sanitizeFilenamePart(categoryName);
  const filename = `${safe}-${new Date().toLocaleDateString()}-${Date.now()}.pdf`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function resolveExecutiveCode(userType: string | undefined, externalId: string | undefined): string {
  if (userType === "ADMINHO" || userType === "ADMIN") {
    return "admin";
  }
  return externalId ?? "";
}

export function PriceListPageContent() {
  const { user } = useAuth();
  const [customerCategory, setCustomerCategory] = useState<string[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchInput), SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const filteredCategory = useMemo(() => {
    const key = debouncedSearch.trim().toLowerCase();
    if (!key) return customerCategory;
    return customerCategory.filter((cat) => cat.toLowerCase().includes(key));
  }, [customerCategory, debouncedSearch]);

  const loadCategories = useCallback(async () => {
    const executiveCode = resolveExecutiveCode(user?.userType, user?.externalId as string | undefined);
    if (!executiveCode) {
      setCustomerCategory([]);
      setLoading(false);
      toastService.error("Missing user context.");
      return;
    }
    setLoading(true);
    try {
      const list = await fetchCustomerCategories(executiveCode);
      setCustomerCategory(list);
    } catch {
      toastService.error("Failed to load categories.");
      setCustomerCategory([]);
    } finally {
      setLoading(false);
    }
  }, [user?.externalId, user?.userType]);

  useEffect(() => {
    if (!user) return;
    void loadCategories();
  }, [user, loadCategories]);

  const handleDownload = useCallback(async (categoryName: string) => {
    setDownloadingKey(categoryName);
    try {
      const buffer = await downloadPriceListPdf(categoryName);
      triggerPdfDownload(buffer, categoryName);
    } catch {
      toastService.error("File not found!");
    } finally {
      setDownloadingKey(null);
    }
  }, []);

  return (
    <div className="p-4 md:p-6">
      <Card title="Price List" className="max-w-4xl">
        <Space direction="vertical" size="middle" className="w-full">
          <Input
            allowClear
            placeholder="Search category by name"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search categories"
          />
          <Spin spinning={loading}>
            {filteredCategory.length === 0 && !loading ? (
              <Empty description="No record found!" />
            ) : (
              <List
                bordered
                dataSource={filteredCategory}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <Button
                        key="download"
                        type="link"
                        icon={<DownloadOutlined />}
                        loading={downloadingKey === item}
                        onClick={() => void handleDownload(item)}
                      >
                        Download
                      </Button>,
                    ]}
                  >
                    {item}
                  </List.Item>
                )}
              />
            )}
          </Spin>
        </Space>
      </Card>
    </div>
  );
}
