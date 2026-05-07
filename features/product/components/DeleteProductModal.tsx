"use client";

import { ConfirmationModal } from "@/shared/components/ConfirmationModal/ConfirmationModal";

type DeleteProductModalProps = {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
};

export function DeleteProductModal({ open, onConfirm, onCancel, loading }: DeleteProductModalProps) {
  return (
    <ConfirmationModal
      open={open}
      title="Confirm Delete"
      description="Are you sure you want to delete this?"
      confirmText="Delete"
      onConfirm={onConfirm}
      onCancel={onCancel}
      loading={loading}
    />
  );
}

