"use client";

import { Modal } from "antd";
import { useTranslations } from "next-intl";

type ConfirmationModalProps = {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
};

export function ConfirmationModal({
  open,
  onConfirm,
  onCancel,
  title,
  description,
  confirmText,
  cancelText,
  loading = false,
}: ConfirmationModalProps) {
  const t = useTranslations("common");

  return (
    <Modal
      open={open}
      title={title}
      onOk={onConfirm}
      onCancel={onCancel}
      okText={confirmText ?? t("confirm")}
      cancelText={cancelText ?? t("cancel")}
      confirmLoading={loading}
      destroyOnHidden
    >
      {description && <p>{description}</p>}
    </Modal>
  );
}
