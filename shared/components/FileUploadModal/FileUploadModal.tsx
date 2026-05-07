"use client";

import { useMemo, useRef, useState } from "react";
import { Button, Modal } from "antd";
import * as XLSX from "xlsx";
import { toastService } from "@/core/services/toast.service";
import { UPLOAD_CONFIGS, type UploadContext } from "@/shared/components/FileUploadModal/upload-config";

type FileUploadModalProps = {
  open: boolean;
  context: UploadContext | null;
  onCancel: () => void;
  onSuccess: () => void;
};

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function isXlsxFile(file: File): boolean {
  if (file.type === XLSX_MIME) return true;
  return file.name.toLowerCase().endsWith(".xlsx");
}

function normalize(value: unknown): string {
  return String(value ?? "").trim().toLowerCase();
}

export function FileUploadModal({ open, context, onCancel, onSuccess }: FileUploadModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isValidHeader, setIsValidHeader] = useState(false);
  const [uploading, setUploading] = useState(false);

  const config = useMemo(() => (context ? UPLOAD_CONFIGS[context] : null), [context]);

  const reset = () => {
    setSelectedFile(null);
    setIsValidHeader(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  const close = () => {
    reset();
    onCancel();
  };

  const downloadTemplate = () => {
    if (!config) return;
    const link = document.createElement("a");
    link.href = config.templatePath;
    link.download = config.templateFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const validateHeader = async (file: File): Promise<boolean> => {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const firstSheetName = workbook.SheetNames[0];
    const firstSheet = firstSheetName ? workbook.Sheets[firstSheetName] : undefined;
    if (!firstSheet || !config) return false;
    const rows = XLSX.utils.sheet_to_json<(string | number | boolean | null)[]>(firstSheet, {
      header: 1,
    });
    const fileHeader = Array.isArray(rows[0]) ? rows[0] : [];
    if (fileHeader.length !== config.requiredHeaders.length) return false;
    return config.requiredHeaders.every((header, idx) => normalize(fileHeader[idx]) === normalize(header));
  };

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !config) return;
    if (!isXlsxFile(file)) {
      toastService.error("Input file format not supported. Please upload Excel (.xlsx).");
      e.target.value = "";
      return;
    }
    try {
      const valid = await validateHeader(file);
      if (!valid) {
        toastService.error("Invalid file format.");
        e.target.value = "";
        setSelectedFile(null);
        setIsValidHeader(false);
        return;
      }
      setSelectedFile(file);
      setIsValidHeader(true);
    } catch (err) {
      console.error("Excel validation failed", err);
      toastService.error("Failed to read file.");
      e.target.value = "";
      setSelectedFile(null);
      setIsValidHeader(false);
    }
  };

  const onUpload = async () => {
    if (!config || !selectedFile || !isValidHeader) return;
    setUploading(true);
    try {
      const res = (await config.upload(selectedFile)) as { message?: string } | undefined;
      toastService.success(res?.message ?? "Upload completed successfully.");
      reset();
      onSuccess();
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal
      title={config?.title ?? "Upload Excel"}
      open={open && !!context}
      onCancel={close}
      footer={[
        <Button key="cancel" onClick={close} disabled={uploading}>
          Cancel
        </Button>,
        <Button
          key="upload"
          type="primary"
          loading={uploading}
          disabled={!selectedFile || !isValidHeader}
          onClick={() => void onUpload()}
        >
          Upload
        </Button>,
      ]}
      destroyOnHidden
    >
      <div className="space-y-3">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">{config?.hint}</p>
        <Button onClick={downloadTemplate} disabled={!config || uploading}>
          Download Format
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="hidden"
          onChange={(e) => void onFileChange(e)}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => inputRef.current?.click()} disabled={uploading}>
            Choose file
          </Button>
          <span className="text-sm text-neutral-500">
            {selectedFile?.name ?? "No file selected"}
          </span>
        </div>
      </div>
    </Modal>
  );
}
