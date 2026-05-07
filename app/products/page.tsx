"use client";

import { useEffect, useMemo, useState } from "react";
import { RouteGuard } from "@/core/components/RouteGuard";
import { toastService } from "@/core/services/toast.service";
import { ProductsLayout } from "@/features/product/components/ProductsLayout";
import { ProductFilters } from "@/features/product/components/ProductFilters";
import { ProductTable } from "@/features/product/components/ProductTable";
import { ProductFormModal } from "@/features/product/components/ProductFormModal";
import { DeleteProductModal } from "@/features/product/components/DeleteProductModal";
import {
  ProductExportUpdateSelectionModal,
  type ProductExportSelectionType,
} from "@/features/product/components/ProductExportUpdateSelectionModal";
import { useParentCategoriesForProduct } from "@/features/product/hooks/useParentCategoriesForProduct";
import { useChildCategoriesForProduct } from "@/features/product/hooks/useChildCategoriesForProduct";
import { useProductList } from "@/features/product/hooks/useProductList";
import {
  createProduct,
  deleteProduct,
  exportL3MProductStatusExcel,
  getFocusedPackImportTemplate,
  updateProduct,
} from "@/features/product/services/product.service";
import { downloadFocusedPackReportFormat } from "@/features/product/utils/focusedPackXlsx";
import type { ProductItem } from "@/features/product/types/product.types";
import { FileUploadModal } from "@/shared/components/FileUploadModal/FileUploadModal";
import type { UploadContext } from "@/shared/components/FileUploadModal/upload-config";

export default function ProductsPage() {
  const parents = useParentCategoriesForProduct();
  const children = useChildCategoriesForProduct();
  const products = useProductList();

  const [selectedParentId, setSelectedParentId] = useState("");

  useEffect(() => {
    if (selectedParentId) return;
    if (parents.loading) return;
    const first = parents.parents[0]?._id;
    if (!first) return;
    setSelectedParentId(first);
    children.setParentId(first);
  }, [parents.loading, parents.parents, selectedParentId, children]);

  useEffect(() => {
    if (!selectedParentId) return;
    if (children.parentId !== selectedParentId) return;
    const firstChildId = children.children[0]?._id;
    if (!firstChildId) {
      products.setChildCategoryId("");
      return;
    }
    products.setChildCategoryId(firstChildId);
  }, [selectedParentId, children.parentId, children.children, products]);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [productModalMode, setProductModalMode] = useState<"add" | "edit">("add");
  const [selectedForEdit, setSelectedForEdit] = useState<ProductItem | null>(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedForDelete, setSelectedForDelete] = useState<ProductItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  const [selectionModalOpen, setSelectionModalOpen] = useState(false);
  const [selectionMode, setSelectionMode] = useState<"export" | "update">("export");

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadContext, setUploadContext] = useState<UploadContext | null>(null);

  const selectedChildId = products.childCategoryId;

  const childOptionsForFilters = useMemo(() => children.children, [children.children]);

  const openAdd = () => {
    setProductModalMode("add");
    setSelectedForEdit(null);
    setProductModalOpen(true);
  };

  const openEdit = (row: ProductItem) => {
    setProductModalMode("edit");
    setSelectedForEdit(row);
    setProductModalOpen(true);
  };

  const closeProductModal = () => {
    setProductModalOpen(false);
    setSelectedForEdit(null);
  };

  const submitProduct = async (values: {
    parentCategoryId: string;
    categoryId: string;
    name: string;
    productCode: string;
    productSysCode: string;
    price: number;
    packType?: string;
    netWeight: number;
    currentCaseSize: number;
    unit: string;
    isFocusedPack?: string;
  }) => {
    try {
      if (productModalMode === "edit" && selectedForEdit?._id) {
        await updateProduct({
          productId: selectedForEdit._id,
          name: values.name,
          price: values.price,
          productCode: values.productCode,
          productSysCode: values.productSysCode,
          parentCategoryId: values.parentCategoryId,
          categoryId: values.categoryId,
          isFocusedPack: values.isFocusedPack,
        });
        toastService.success("Product Updated Successfully!");
      } else {
        await createProduct({
          ...values,
          priceType: "Standard Price",
          lastUpdatedAt: Date.now(),
        });
        toastService.success("Product Added Successfully!");
      }
      closeProductModal();
      products.refetch();
    } catch (err: unknown) {
      console.error("Save product failed", err);
      const e = err as { error?: { message?: string }; message?: string } | null;
      toastService.error(e?.error?.message ?? e?.message ?? "Failed to save product");
    }
  };

  const openDelete = (row: ProductItem) => {
    setSelectedForDelete(row);
    setDeleteModalOpen(true);
  };

  const closeDelete = () => {
    setDeleteModalOpen(false);
    setSelectedForDelete(null);
    setDeleteLoading(false);
  };

  const confirmDelete = async () => {
    if (!selectedForDelete?._id) return;
    setDeleteLoading(true);
    try {
      await deleteProduct(selectedForDelete._id);
      toastService.success("Product Deleted Successfully!");
      closeDelete();
      products.refetch();
    } catch (err: unknown) {
      console.error("Delete product failed", err);
      const e = err as { error?: { message?: string }; message?: string } | null;
      toastService.error(e?.error?.message ?? e?.message ?? "Failed to delete product");
      setDeleteLoading(false);
    }
  };

  const openExportSelection = () => {
    setSelectionMode("export");
    setSelectionModalOpen(true);
  };

  const openUpdateSelection = () => {
    setSelectionMode("update");
    setSelectionModalOpen(true);
  };

  const closeSelectionModal = () => setSelectionModalOpen(false);

  const runExport = async (selectedType: ProductExportSelectionType) => {
    if (selectedType === "focusedPack") {
      const res = await getFocusedPackImportTemplate();
      const rows = res?.body;
      if (!rows?.length) {
        toastService.error("Product not available!");
        return;
      }
      downloadFocusedPackReportFormat(rows);
      return;
    }
    setBulkActionLoading(true);
    try {
      const buf = await exportL3MProductStatusExcel();
      if (!buf?.byteLength) {
        toastService.error("Data not available.");
        return;
      }
      const file = new Blob([buf], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = "product_status.xlsx";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBulkActionLoading(false);
    }
  };

  const onSelectionConfirm = async (selectedType: ProductExportSelectionType) => {
    closeSelectionModal();
    if (selectionMode === "export") {
      if (selectedType === "focusedPack") {
        setBulkActionLoading(true);
        try {
          await runExport(selectedType);
        } catch (err) {
          console.error("Export failed", err);
        } finally {
          setBulkActionLoading(false);
        }
        return;
      }
      await runExport(selectedType);
      return;
    }

    if (selectedType === "focusedPack") {
      setUploadContext("Focused Pack");
    } else {
      setUploadContext("Product Status");
    }
    setUploadModalOpen(true);
  };

  const closeUploadModal = () => {
    setUploadModalOpen(false);
    setUploadContext(null);
  };

  const onUploadSuccess = () => {
    closeUploadModal();
    products.refetch();
    products.setPage(1);
  };

  return (
    <RouteGuard>
      <ProductsLayout>
        <div className="space-y-4">
          {products.error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
              {products.error}
            </div>
          )}

          <ProductFilters
            search={products.search}
            onSearchChange={products.setSearch}
            parents={parents.parents}
            selectedParentId={selectedParentId}
            onParentChange={(id) => {
              setSelectedParentId(id);
              children.setParentId(id);
              products.setChildCategoryId("");
            }}
            childCategories={childOptionsForFilters}
            selectedChildId={selectedChildId}
            onChildChange={(id) => products.setChildCategoryId(id)}
            pageSize={products.pageSize}
            onPageSizeChange={products.setPageSize}
            pageSizeOptions={products.pageSizeOptions}
            onAddNew={openAdd}
            addDisabled={!selectedChildId}
            onExportClick={openExportSelection}
            onUpdateClick={openUpdateSelection}
            bulkActionLoading={bulkActionLoading}
          />

          <ProductTable
            dataSource={products.list}
            loading={products.loading}
            pagination={{
              current: products.page,
              pageSize: products.pageSize,
              total: products.total,
              onChange: (p, size) => {
                products.setPage(p);
                if (size !== products.pageSize) products.setPageSize(size);
              },
            }}
            onEdit={openEdit}
            onDelete={openDelete}
          />
        </div>

        <ProductExportUpdateSelectionModal
          open={selectionModalOpen}
          mode={selectionMode}
          onCancel={closeSelectionModal}
          onConfirm={(t) => void onSelectionConfirm(t)}
        />

        <FileUploadModal
          open={uploadModalOpen}
          context={uploadContext}
          onCancel={closeUploadModal}
          onSuccess={onUploadSuccess}
        />

        <ProductFormModal
          open={productModalOpen}
          mode={productModalMode}
          parents={parents.parents}
          selectedParentId={selectedParentId}
          selectedChildId={selectedChildId}
          initialProduct={selectedForEdit}
          onCancel={closeProductModal}
          onSubmit={submitProduct}
        />

        <DeleteProductModal
          open={deleteModalOpen}
          onConfirm={confirmDelete}
          onCancel={closeDelete}
          loading={deleteLoading}
        />
      </ProductsLayout>
    </RouteGuard>
  );
}
