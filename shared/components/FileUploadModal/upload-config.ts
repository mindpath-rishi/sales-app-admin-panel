"use client";

import {
  uploadCategoryExcel,
} from "@/features/category/services/category.service";
import { updateCustomerStatusByExcel } from "@/features/customers/services/customer.service";
import {
  uploadCompProductsExcel,
  uploadDgProductsExcel,
} from "@/features/dg-product/services/dg-product.service";
import {
  patchUpdateProductStatusByExcel,
  patchUpdateProductsByExcel,
} from "@/features/product/services/product.service";

export type UploadContext =
  | "Dairy Gold Product"
  | "Comp Product"
  | "Category"
  | "Focused Pack"
  | "Product Status"
  | "Customer Status";

export type UploadConfig = {
  title: string;
  hint: string;
  templateFileName: string;
  templatePath: string;
  requiredHeaders: string[];
  upload: (file: File) => Promise<{ message?: string } | unknown>;
};

export const UPLOAD_CONFIGS: Record<UploadContext, UploadConfig> = {
  "Dairy Gold Product": {
    title: "Upload Dairy Gold Product",
    hint: "Use the DG product format exactly as provided in the template.",
    templateFileName: "dg_product_format.xlsx",
    templatePath: "/format/dg_product_format.xlsx",
    requiredHeaders: [
      "brand",
      "masterCode",
      "masterName",
      "productCode",
      "productName",
      "unitSize",
      "caseSize",
      "productCategory",
      "subCategory",
    ],
    upload: uploadDgProductsExcel,
  },
  "Comp Product": {
    title: "Upload Comp Product",
    hint: "Use the competition product template with mapped TK codes.",
    templateFileName: "comp_products_format.xlsx",
    templatePath: "/format/comp_products_format.xlsx",
    requiredHeaders: [
      "brand",
      "masterCode",
      "masterName",
      "productCode",
      "productName",
      "unitSize",
      "caseSize",
      "productCategory",
      "subCategory",
      "tkMasterCode",
      "tkProductCode",
    ],
    upload: uploadCompProductsExcel,
  },
  Category: {
    title: "Upload Category",
    hint: "Columns must be: name, type, parent category name.",
    templateFileName: "category_format.xlsx",
    templatePath: "/format/category_format.xlsx",
    requiredHeaders: ["name", "type", "parent category name"],
    upload: uploadCategoryExcel,
  },
  "Focused Pack": {
    title: "Update products (Focused Pack)",
    hint: "Use the focused pack format for product update.",
    templateFileName: "product_update_format.xlsx",
    templatePath: "/format/product_update_format.xlsx",
    requiredHeaders: [
      "productCode",
      "productName",
      "masterCode",
      "masterName",
      "isFocusedPack",
    ],
    upload: patchUpdateProductsByExcel,
  },
  "Product Status": {
    title: "Update Product Status (L3M)",
    hint: "Use Product Name, Product Code, Active In Last 3 Month.",
    templateFileName: "product_status_format.xlsx",
    templatePath: "/format/product_status_format.xlsx",
    requiredHeaders: ["Product Name", "Product Code", "Active In Last 3 Month"],
    upload: patchUpdateProductStatusByExcel,
  },
  "Customer Status": {
    title: "Update Customer Status (L3M)",
    hint: "Use Customer Name, External ID, Province, Active In Last 3 Month.",
    templateFileName: "customer_status_format.xlsx",
    templatePath: "/format/customer_status_format.xlsx",
    requiredHeaders: ["Customer Name", "External ID", "Province", "Active In Last 3 Month"],
    upload: updateCustomerStatusByExcel,
  },
};
