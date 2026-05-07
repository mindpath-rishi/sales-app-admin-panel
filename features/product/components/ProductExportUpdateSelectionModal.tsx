"use client";

import { useEffect, useState } from "react";
import { Button, Modal, Radio } from "antd";

export type ProductExportSelectionType = "focusedPack" | "L3MStatus";

type ProductExportUpdateSelectionModalProps = {
  open: boolean;
  mode: "export" | "update";
  onCancel: () => void;
  onConfirm: (selectedType: ProductExportSelectionType) => void;
};

export function ProductExportUpdateSelectionModal({
  open,
  mode,
  onCancel,
  onConfirm,
}: ProductExportUpdateSelectionModalProps) {
  const [selectedType, setSelectedType] = useState<ProductExportSelectionType>("focusedPack");

  useEffect(() => {
    if (open) setSelectedType("focusedPack");
  }, [open]);

  const title = mode === "export" ? "Export — select type" : "Update — select type";

  return (
    <Modal
      title={title}
      open={open}
      onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel}>
          Cancel
        </Button>,
        <Button key="submit" type="primary" onClick={() => onConfirm(selectedType)}>
          Submit
        </Button>,
      ]}
      destroyOnClose
    >
      <Radio.Group
        className="flex flex-col gap-3"
        value={selectedType}
        onChange={(e) => setSelectedType(e.target.value)}
      >
        <Radio value="focusedPack">Focused Pack</Radio>
        <Radio value="L3MStatus">Products Active/Inactive Status</Radio>
      </Radio.Group>
    </Modal>
  );
}
