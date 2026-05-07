"use client";

import { useMemo, useState } from "react";
import { RouteGuard } from "@/core/components/RouteGuard";
import { toastService } from "@/core/services/toast.service";
import { DGProductsLayout } from "@/features/dg-product/components/DGProductsLayout";
import { DGProductFilters, type DgBrandFilterValue } from "@/features/dg-product/components/DGProductFilters";
import { DGProductTable } from "@/features/dg-product/components/DGProductTable";
import { DeleteDgCompModal } from "@/features/dg-product/components/DeleteDgCompModal";
import { DgCompFormModal, type DgCompModalMode } from "@/features/dg-product/components/DgCompFormModal";
import { ViewCompProductsModal } from "@/features/dg-product/components/ViewCompProductsModal";
import { useParentCategoriesForDgProduct } from "@/features/dg-product/hooks/useParentCategoriesForDgProduct";
import { useChildCategoriesForDgProduct } from "@/features/dg-product/hooks/useChildCategoriesForDgProduct";
import { useDgProductList } from "@/features/dg-product/hooks/useDgProductList";
import {
  createCompProduct,
  createDgProduct,
  deleteDgProduct,
  editDgProduct,
  getDgProductList,
} from "@/features/dg-product/services/dg-product.service";
import type { DgCompProductItem } from "@/features/dg-product/types/dg-product.types";
import { buildDgAndCompSheetRows } from "@/features/dg-product/utils/buildDgCompExcelRows";
import { FileUploadModal } from "@/shared/components/FileUploadModal/FileUploadModal";
import type { UploadContext } from "@/shared/components/FileUploadModal/upload-config";

export default function DgProductsPage() {
  const parents = useParentCategoriesForDgProduct();
  const children = useChildCategoriesForDgProduct();
  const dg = useDgProductList();

  const [selectedParentId, setSelectedParentId] = useState("");

  const onParentChange = (id: string) => {
    setSelectedParentId(id);
    children.setParentId(id);
    dg.setSubCategory("");
    const name = id ? parents.parents.find((x) => x._id === id)?.name : undefined;
    dg.setParentCategoryName(name);
  };

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<DgCompModalMode>("addDg");
  const [selectedForEdit, setSelectedForEdit] = useState<DgCompProductItem | null>(null);
  const [prePopulated, setPrePopulated] = useState<{ masterCode?: string; tkProductCode?: string } | null>(
    null,
  );

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [selectedForDelete, setSelectedForDelete] = useState<DgCompProductItem | null>(null);

  const [downloadLoading, setDownloadLoading] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadContext, setUploadContext] = useState<UploadContext | null>(null);

  const [viewCompOpen, setViewCompOpen] = useState(false);
  const [selectedDgForComp, setSelectedDgForComp] = useState<DgCompProductItem | null>(null);

  const childOptionsForSelectedParent = useMemo(() => children.children, [children.children]);

  const openAddDg = () => {
    setFormMode("addDg");
    setSelectedForEdit(null);
    setPrePopulated(null);
    setFormOpen(true);
  };

  const openAddComp = (row: DgCompProductItem) => {
    setFormMode("addComp");
    setSelectedForEdit(null);
    setPrePopulated({ masterCode: row.masterCode, tkProductCode: row.productCode });
    setFormOpen(true);
  };

  const openEditDg = (row: DgCompProductItem) => {
    setFormMode("editDg");
    setSelectedForEdit(row);
    setPrePopulated(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setSelectedForEdit(null);
    setPrePopulated(null);
  };

  const submitForm = async (
    payload: DgCompProductItem,
    meta?: { masterCode?: string; tkProductCode?: string },
  ) => {
    try {
      if (formMode === "addComp") {
        if (!meta?.masterCode || !meta?.tkProductCode) {
          toastService.error("Missing master code/product code.");
          return;
        }
        await createCompProduct({
          masterCode: meta.masterCode,
          tkProductCode: meta.tkProductCode,
          product: payload,
        });
        toastService.success("Comp product added successfully!");
      } else if (formMode === "editDg") {
        await editDgProduct(payload);
        toastService.success("DG product updated successfully!");
      } else {
        await createDgProduct({ product: payload });
        toastService.success("DG product added successfully!");
      }
      closeForm();
      dg.refetch();
    } catch (err: unknown) {
      console.error("DG product save failed", err);
      const e = err as { error?: { message?: string }; message?: string } | null;
      toastService.error(e?.error?.message ?? e?.message ?? "Failed to save product");
    }
  };

  const openDeleteDg = (row: DgCompProductItem) => {
    setSelectedForDelete(row);
    setDeleteOpen(true);
  };

  const closeDelete = () => {
    setDeleteOpen(false);
    setSelectedForDelete(null);
    setDeleteLoading(false);
  };

  const confirmDelete = async () => {
    if (!selectedForDelete?._id) return;
    setDeleteLoading(true);
    try {
      await deleteDgProduct(selectedForDelete._id);
      toastService.success("Product deleted successfully!");
      closeDelete();
      dg.refetch();
    } catch (err: unknown) {
      console.error("Delete DG product failed", err);
      const e = err as { error?: { message?: string }; message?: string } | null;
      toastService.error(e?.error?.message ?? e?.message ?? "Failed to delete product");
      setDeleteLoading(false);
    }
  };

  const onViewComp = (row: DgCompProductItem) => {
    setSelectedDgForComp(row);
    setViewCompOpen(true);
  };

  const downloadDgAndComp = async () => {
    setDownloadLoading(true);
    try {
      const res = await getDgProductList({
        skip: "0",
        limit: "700",
        requestType: "dashboard",
        brand: "dg",
      });

      const first = res?.body?.[0];
      const sheetData = first?.data ?? [];

      if (!Array.isArray(sheetData) || sheetData.length === 0) {
        toastService.error("No data returned for download.");
        return;
      }

      const { preparetk, prepareComp } = buildDgAndCompSheetRows(sheetData as DgCompProductItem[]);
      const XLSX = await import("xlsx");

      const workSheet = XLSX.utils.json_to_sheet(preparetk);
      const workBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workBook, workSheet, "Sheet1");
      XLSX.writeFile(workBook, "dgProduct.xlsx");

      const workSheetComp = XLSX.utils.json_to_sheet(prepareComp);
      const workBookComp = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workBookComp, workSheetComp, "Sheet1");
      XLSX.writeFile(workBookComp, "compProduct.xlsx");

      toastService.success("Downloaded dgProduct.xlsx and compProduct.xlsx");
    } catch (err: unknown) {
      console.error("Download failed", err);
      const e = err as { error?: { message?: string }; message?: string } | null;
      toastService.error(e?.error?.message ?? e?.message ?? "Failed to download");
    } finally {
      setDownloadLoading(false);
    }
  };

  const openUploadDg = () => {
    setUploadContext("Dairy Gold Product");
    setUploadModalOpen(true);
  };

  const openUploadComp = () => {
    setUploadContext("Comp Product");
    setUploadModalOpen(true);
  };

  const closeUploadModal = () => {
    setUploadModalOpen(false);
    setUploadContext(null);
  };

  const onUploadSuccess = () => {
    closeUploadModal();
    dg.refetch();
    dg.setPage(1);
  };

  return (
    <RouteGuard>
      <DGProductsLayout>
        <div className="space-y-4">
          {dg.error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
              {dg.error}
            </div>
          )}

          <DGProductFilters
            search={dg.search}
            onSearchChange={dg.setSearch}
            parents={parents.parents}
            parentId={selectedParentId}
            onParentChange={onParentChange}
            childCategories={childOptionsForSelectedParent}
            subCategory={dg.subCategory}
            onSubCategoryChange={dg.setSubCategory}
            brand={dg.brand as DgBrandFilterValue}
            onBrandChange={(v) => dg.setBrand(v)}
            pageSize={dg.pageSize}
            onPageSizeChange={dg.setPageSize}
            pageSizeOptions={dg.pageSizeOptions}
            onAddNewDg={openAddDg}
            onDownload={downloadDgAndComp}
            downloadDisabled={downloadLoading}
            downloadLoading={downloadLoading}
            onOpenUploadDg={openUploadDg}
            onOpenUploadComp={openUploadComp}
          />

          <DGProductTable
            dataSource={dg.list}
            loading={dg.loading}
            pagination={{
              current: dg.page,
              pageSize: dg.pageSize,
              total: dg.total,
              onChange: (p, size) => {
                dg.setPage(p);
                if (size !== dg.pageSize) dg.setPageSize(size);
              },
            }}
            onViewComp={onViewComp}
            onAddComp={openAddComp}
            onEditDg={openEditDg}
            onDeleteDg={openDeleteDg}
          />
        </div>

        <DgCompFormModal
          open={formOpen}
          mode={formMode}
          parents={parents.parents}
          childCategories={childOptionsForSelectedParent}
          initialProduct={selectedForEdit}
          prePopulated={prePopulated}
          onCancel={closeForm}
          onSubmit={submitForm}
        />

        <DeleteDgCompModal
          open={deleteOpen}
          mode="dg"
          onConfirm={confirmDelete}
          onCancel={closeDelete}
          loading={deleteLoading}
        />

        <ViewCompProductsModal
          open={viewCompOpen}
          dgProduct={selectedDgForComp}
          onClose={() => {
            setViewCompOpen(false);
            setSelectedDgForComp(null);
          }}
        />
        <FileUploadModal
          open={uploadModalOpen}
          context={uploadContext}
          onCancel={closeUploadModal}
          onSuccess={onUploadSuccess}
        />
      </DGProductsLayout>
    </RouteGuard>
  );
}
