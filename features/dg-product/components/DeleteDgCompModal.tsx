"use client";

import { ConfirmationModal } from "@/shared/components/ConfirmationModal/ConfirmationModal";

type DeleteDgCompModalProps = {
  open: boolean;
  mode: "dg" | "comp";
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
};

export function DeleteDgCompModal({ open, mode, onConfirm, onCancel, loading }: DeleteDgCompModalProps) {
  return (
    <ConfirmationModal
      open={open}
      title="Confirm Delete"
      description={
        mode === "dg"
          ? "Are you sure you want to delete this product and it's comp products?"
          : "Are you sure you want to delete this?"
      }
      confirmText="Delete"
      onConfirm={onConfirm}
      onCancel={onCancel}
      loading={loading}
    />
  );
}
