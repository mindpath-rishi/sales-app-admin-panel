"use client";

import { useRef, useState } from "react";
import { Button, Modal } from "antd";
import { patchUpdateProductStatusByExcel, patchUpdateProductsByExcel } from "@/features/product/services/product.service";
import { toastService } from "@/core/services/toast.service";

type ProductExcelUploadContext = "Focused Pack" | "Product Status";

type ProductExcelUploadModalProps = {
  open: boolean;
  context: ProductExcelUploadContext | null;
  onCancel: () => void;
  onSuccess: () => void;
};

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export function ProductExcelUploadModal({ open, context, onCancel, onSuccess }: ProductExcelUploadModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const reset = () => {
    setFile(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleClose = () => {
    reset();
    onCancel();
  };

  const onPick = () => inputRef.current?.click();

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.type !== XLSX_MIME) {
      toastService.error("Please upload an Excel file (.xlsx).");
      e.target.value = "";
      return;
    }
    setFile(f);
  };

  const upload = async () => {
    if (!file || !context) return;
    setUploading(true);
    try {
      if (context === "Focused Pack") {
        await patchUpdateProductsByExcel(file);
      } else {
        await patchUpdateProductStatusByExcel(file);
      }
      toastService.success("Upload completed successfully.");
      reset();
      onSuccess();
    } catch (err: unknown) {
      console.error("Excel upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  const title =
    context === "Focused Pack"
      ? "Update products (Focused Pack)"
      : context === "Product Status"
        ? "Update product status (L3M)"
        : "Upload Excel";

  const hint =
    context === "Focused Pack"
      ? "Use the focused pack report format (productCode, productName, masterCode, masterName, isFocusedPack)."
      : "Use the product status format (Product Name, Product Code, Active In Last 3 Month).";

  return (
    <Modal
      title={title}
      open={open && !!context}
      onCancel={handleClose}
      footer={[
        <Button key="cancel" onClick={handleClose} disabled={uploading}>
          Cancel
        </Button>,
        <Button key="ok" type="primary" loading={uploading} disabled={!file} onClick={() => void upload()}>
          Upload
        </Button>,
      ]}
      destroyOnClose
    >
      <p className="mb-3 text-sm text-neutral-600 dark:text-neutral-400">{hint}</p>
      <input ref={inputRef} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="hidden" onChange={onFileChange} />
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={onPick}>Choose file</Button>
        <span className="text-sm text-neutral-500">{file?.name ?? "No file selected"}</span>
      </div>
    </Modal>
  );
}
