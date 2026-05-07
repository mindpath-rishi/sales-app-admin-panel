"use client";

import { FileExcelOutlined } from "@ant-design/icons";
import type { TableColumnsType } from "antd";
import { Button, Card, DatePicker, Input, Modal, Select, Space, Table, Typography } from "antd";
import { useCallback, useMemo, useState } from "react";
import type { MilkCollectionRow } from "../types/milk-collection.types";
import { exportMilkCollectionXlsx } from "../utils/exportMilkCollectionXlsx";
import { useMilkCollectionPage } from "../hooks/useMilkCollectionPage";

type ImagePreview = { open: boolean; url: string; title: string; time: string };

function na(v: unknown): string {
  if (v === undefined || v === null || v === "") return "N/A";
  return String(v);
}

function InspectCard({
  title,
  value,
  imageUrl,
  imageTime,
  onViewImage,
}: {
  title: string;
  value: string;
  imageUrl?: string;
  imageTime?: string;
  onViewImage: (url: string, imgTitle: string, time: string) => void;
}) {
  const canView = Boolean(imageUrl);
  return (
    <Card size="small" className="text-center" title={title}>
      <Typography.Text strong className="block min-h-[24px]">
        {value}
      </Typography.Text>
      <Button
        type="default"
        size="small"
        className="mt-2"
        disabled={!canView}
        onClick={() => {
          if (imageUrl) onViewImage(imageUrl, title, imageTime ?? "");
        }}
      >
        View Image
      </Button>
    </Card>
  );
}

export function MilkCollectionPageContent() {
  const mc = useMilkCollectionPage();
  const [detailRow, setDetailRow] = useState<MilkCollectionRow | null>(null);
  const [imagePreview, setImagePreview] = useState<ImagePreview>({
    open: false,
    url: "",
    title: "",
    time: "",
  });

  const openImage = useCallback((url: string, title: string, time: string) => {
    setImagePreview({ open: true, url, title, time });
  }, []);

  const mceOptions = useMemo(
    () => [
      { value: "All", label: "All MCE" },
      ...mc.mceList.map((m) => ({
        value: `${m.externalId}/${m.name}`,
        label: m.name,
      })),
    ],
    [mc.mceList],
  );

  const columns: TableColumnsType<MilkCollectionRow> = useMemo(
    () => [
      { title: "Date", dataIndex: "createdAt", key: "createdAt", width: 120 },
      { title: "Collection Point Name", dataIndex: "collectionPointName", key: "collectionPointName", ellipsis: true },
      { title: "Contact Person", dataIndex: "contactPerson", key: "contactPerson", width: 140 },
      { title: "MC ID", dataIndex: "mcId", key: "mcId", width: 100 },
      { title: "Driver Name", dataIndex: "driverName", key: "driverName", width: 120 },
      { title: "Vehicle Number", dataIndex: "vehicleNumber", key: "vehicleNumber", width: 120 },
      {
        title: "MCE Name",
        key: "mce",
        width: 160,
        render: (_, r) => `${r.mceName ?? ""} (${r.mceCode ?? ""})`,
      },
      {
        title: "Quantity (Litres)",
        dataIndex: "milkQtyInLiters",
        key: "milkQtyInLiters",
        align: "right",
        width: 120,
      },
      {
        title: "Details",
        key: "details",
        width: 100,
        render: (_, row) => (
          <Button type="primary" size="small" onClick={() => setDetailRow(row)}>
            VIEW
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Typography.Title level={4} className="!mb-0">
          Milk Collection
        </Typography.Title>
        <Button
          type="primary"
          icon={<FileExcelOutlined />}
          disabled={mc.rows.length === 0}
          onClick={() => exportMilkCollectionXlsx(mc.rows)}
        >
          Export
        </Button>
      </div>

      {mc.listError && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
          {mc.listError}
        </div>
      )}

      <Space wrap className="w-full" size="middle">
        <Input.Search
          placeholder="Search By Collection Point Name"
          allowClear
          className="max-w-xs"
          value={mc.searchInput}
          onChange={(e) => mc.setSearchInput(e.target.value)}
        />
        <Select
          placeholder="Choose Salesman"
          className="min-w-[200px]"
          value={mc.selectedMceKey}
          options={mceOptions}
          onChange={(v) => mc.onMceChange(String(v))}
        />
        <Select
          className="min-w-[120px]"
          value={mc.pageSize}
          onChange={(v) => mc.onPageSizeChange(Number(v))}
          options={[
            { value: 10, label: "10 rows" },
            { value: 20, label: "20 rows" },
            { value: 50, label: "50 rows" },
            { value: 100, label: "100 rows" },
          ]}
        />
        <DatePicker.RangePicker
          value={[mc.fromUi, mc.toUi]}
          onChange={(range) => {
            if (range?.[0] && range[1]) mc.onRangeChange(range[0], range[1]);
          }}
          allowClear={false}
        />
      </Space>

      <Table<MilkCollectionRow>
        rowKey={(r, i) => `${r.collectionId ?? r.mcId ?? i}-${i}`}
        columns={columns}
        dataSource={mc.rows}
        loading={mc.loading}
        pagination={{
          current: mc.page,
          pageSize: mc.pageSize,
          total: mc.total,
          showSizeChanger: false,
          onChange: (p) => mc.setPage(p),
        }}
        scroll={{ x: "max-content" }}
      />

      <Modal
        title="Milk Collection Detail"
        open={!!detailRow}
        onCancel={() => setDetailRow(null)}
        footer={null}
        width={960}
        styles={{ body: { maxHeight: "70vh", overflowY: "auto" } }}
      >
        {detailRow && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
            <InspectCard
              title="Appearance"
              value={na(detailRow.appearanceValue)}
              imageUrl={detailRow.appearancePublicUrl}
              imageTime={detailRow.appearanceTime}
              onViewImage={openImage}
            />
            <InspectCard
              title="Temperature"
              value={na(detailRow.temperatureValue)}
              imageUrl={detailRow.temperaturePublicUrl}
              imageTime={detailRow.temperatureTime}
              onViewImage={openImage}
            />
            <InspectCard
              title="Ethanol"
              value={na(detailRow.ethanolValue)}
              imageUrl={detailRow.ethanolPublicUrl}
              imageTime={detailRow.ethanolTime}
              onViewImage={openImage}
            />
            <InspectCard
              title="Density"
              value={na(detailRow.densityValue)}
              imageUrl={detailRow.densityPublicUrl}
              imageTime={detailRow.densityTime}
              onViewImage={openImage}
            />
            <InspectCard
              title="Mastitis"
              value={na(detailRow.mastitisValue)}
              imageUrl={detailRow.mastitisPublicUrl}
              imageTime={detailRow.mastitisTime}
              onViewImage={openImage}
            />
            <InspectCard
              title="Antibiotic"
              value={na(detailRow.antibioticValue)}
              imageUrl={detailRow.antibioticPublicUrl}
              imageTime={detailRow.antibioticTime}
              onViewImage={openImage}
            />
            <InspectCard
              title="Dip Reading"
              value={na(detailRow.dipReadingValue)}
              imageUrl={detailRow.dipReadingPublicUrl}
              imageTime={detailRow.dipReadingTime}
              onViewImage={openImage}
            />
            <InspectCard
              title="No. of Cans"
              value={na(detailRow.noOfCansValue)}
              imageUrl={detailRow.noOfcansPublicUrl}
              imageTime={detailRow.noOfcansTime}
              onViewImage={openImage}
            />
            <InspectCard
              title="Receipt"
              value={detailRow.receipt ? "Yes" : "No"}
              imageUrl={detailRow.receiptPublicUrl}
              imageTime={detailRow.receiptTime}
              onViewImage={openImage}
            />
            <InspectCard
              title="Weight"
              value={na(detailRow.weight)}
              imageUrl={detailRow.weightPublicUrl}
              imageTime={detailRow.weightTime}
              onViewImage={openImage}
            />
            <InspectCard
              title="Refuel"
              value={na(detailRow.refuel)}
              imageUrl={detailRow.refuelPublicUrl}
              imageTime={detailRow.refuelTime}
              onViewImage={openImage}
            />
            <Card size="small" className="text-center" title="Comment">
              <Typography.Text>{na(detailRow.comment)}</Typography.Text>
            </Card>
            <Card size="small" className="text-center" title="Sample Bottles Collected">
              <Typography.Text>{na(detailRow.sampleBottlesCollected)}</Typography.Text>
            </Card>
            <Card size="small" className="text-center" title="Cooloer Box Collected">
              <Typography.Text>{na(detailRow.coolerBoxCollected)}</Typography.Text>
            </Card>
            <Card size="small" className="text-center" title="Ethanol Collected">
              <Typography.Text>{na(detailRow.ethanolCollected)}</Typography.Text>
            </Card>
            <Card size="small" className="text-center" title="Receipt Book">
              <Typography.Text>{na(detailRow.receiptBook)}</Typography.Text>
            </Card>
            <Card size="small" className="text-center" title="CIP And Tank Cleaning">
              <Typography.Text>{na(detailRow.cipAndTankCleaning)}</Typography.Text>
            </Card>
            <Card size="small" className="text-center" title="Vehicle Cleaning Outside">
              <Typography.Text>{na(detailRow.vehicleCleaningOutside)}</Typography.Text>
            </Card>
            <Card size="small" className="text-center" title="Milk Pump">
              <Typography.Text>{na(detailRow.milkPump)}</Typography.Text>
            </Card>
            <Card size="small" className="text-center" title="Loading/Off Loading Pipes">
              <Typography.Text>{na(detailRow.loadingOffloadingPipes)}</Typography.Text>
            </Card>
            <Card size="small" className="text-center" title="Collection ID">
              <Typography.Text>{na(detailRow.collectionId)}</Typography.Text>
            </Card>
          </div>
        )}
      </Modal>

      <Modal
        title={`${imagePreview.title}${imagePreview.time ? ` (${imagePreview.time})` : ""}`}
        open={imagePreview.open}
        onCancel={() => setImagePreview((s) => ({ ...s, open: false }))}
        footer={null}
        width={720}
      >
        {imagePreview.url ? (
          // eslint-disable-next-line @next/next/no-img-element -- external signed URLs
          <img src={imagePreview.url} alt={imagePreview.title} className="max-h-[70vh] w-full object-contain" />
        ) : null}
      </Modal>
    </div>
  );
}
