"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "antd";
import { CompProductTable } from "@/features/dg-product/components/CompProductTable";
import { DeleteDgCompModal } from "@/features/dg-product/components/DeleteDgCompModal";
import { DgCompFormModal } from "@/features/dg-product/components/DgCompFormModal";
import { useParentCategoriesForDgProduct } from "@/features/dg-product/hooks/useParentCategoriesForDgProduct";
import { useChildCategoriesForDgProduct } from "@/features/dg-product/hooks/useChildCategoriesForDgProduct";
import { deleteCompProduct, editCompProduct } from "@/features/dg-product/services/dg-product.service";
import type { DgCompProductItem } from "@/features/dg-product/types/dg-product.types";
import { toastService } from "@/core/services/toast.service";

type ViewCompProductsModalProps = {
  open: boolean;
  dgProduct: DgCompProductItem | null;
  onClose: () => void;
};

export function ViewCompProductsModal({ open, dgProduct, onClose }: ViewCompProductsModalProps) {
  const parents = useParentCategoriesForDgProduct();
  const children = useChildCategoriesForDgProduct();
  const childOptions = useMemo(() => children.children, [children.children]);

  useEffect(() => {
    if (children.parentId) return;
    if (parents.loading) return;
    const first = parents.parents[0]?._id;
    if (!first) return;
    children.setParentId(first);
  }, [parents.loading, parents.parents, children]);

  const [compProducts, setCompProducts] = useState<DgCompProductItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCompProducts(dgProduct?.competitiveProduct ?? []);
  }, [open, dgProduct]);

  const [editOpen, setEditOpen] = useState(false);
  const [selectedForEdit, setSelectedForEdit] = useState<DgCompProductItem | null>(null);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedForDelete, setSelectedForDelete] = useState<DgCompProductItem | null>(null);

  const openEdit = (row: DgCompProductItem) => {
    setSelectedForEdit(row);
    setEditOpen(true);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setSelectedForEdit(null);
  };

  const submitEdit = async (payload: DgCompProductItem) => {
    try {
      setLoading(true);
      await editCompProduct(payload);
      toastService.success("Comp product updated successfully!");
      setCompProducts((prev) => {
        const idx = prev.findIndex((p) => p.productCode && p.productCode === payload.productCode);
        if (idx === -1) return prev;
        const next = [...prev];
        next.splice(idx, 1, payload);
        return next;
      });
      closeEdit();
    } catch (err: unknown) {
      console.error("Edit comp product failed", err);
      const e = err as { error?: { message?: string }; message?: string } | null;
      toastService.error(e?.error?.message ?? e?.message ?? "Failed to edit comp product");
    } finally {
      setLoading(false);
    }
  };

  const openDelete = (row: DgCompProductItem) => {
    setSelectedForDelete(row);
    setDeleteOpen(true);
  };

  const closeDelete = () => {
    setDeleteOpen(false);
    setSelectedForDelete(null);
    setDeleteLoading(false);
  };

  const confirmDelete = async () => {
    const code = selectedForDelete?.productCode;
    if (!code) return;
    setDeleteLoading(true);
    try {
      await deleteCompProduct(code);
      toastService.success("Comp product deleted successfully!");
      setCompProducts((prev) => prev.filter((p) => p.productCode !== code));
      closeDelete();
    } catch (err: unknown) {
      console.error("Delete comp product failed", err);
      const e = err as { error?: { message?: string }; message?: string } | null;
      toastService.error(e?.error?.message ?? e?.message ?? "Failed to delete comp product");
      setDeleteLoading(false);
    }
  };

  return (
    <>
      <Modal
        open={open}
        onCancel={onClose}
        footer={null}
        title={`Comp Products${dgProduct?.masterCode ? ` - ${dgProduct.masterCode}` : ""}`}
        width={1100}
        destroyOnClose
      >
        <CompProductTable
          dataSource={compProducts}
          loading={loading}
          onEditComp={openEdit}
          onDeleteComp={openDelete}
        />
      </Modal>

      <DgCompFormModal
        open={editOpen}
        mode="editComp"
        parents={parents.parents}
        childCategories={childOptions}
        initialProduct={selectedForEdit}
        onCancel={closeEdit}
        onSubmit={submitEdit}
      />

      <DeleteDgCompModal
        open={deleteOpen}
        mode="comp"
        onConfirm={confirmDelete}
        onCancel={closeDelete}
        loading={deleteLoading}
      />
    </>
  );
}
