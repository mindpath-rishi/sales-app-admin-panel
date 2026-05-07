import type { DgCompProductItem } from "@/features/dg-product/types/dg-product.types";

/** Mirrors Angular `tk-product.component.ts` `onDownloadSheet` row shapes. */
export function buildDgAndCompSheetRows(sheetData: DgCompProductItem[]) {
  const preparetk: Record<string, unknown>[] = [];
  const prepareComp: Record<string, unknown>[] = [];

  for (const item of sheetData) {
    const tkobj: Record<string, unknown> = {
      "DG Product Name": item.productName,
      "DG Product Code": item.productCode,
      BRAND: item.BRAND ?? item.brand,
      isDGproduct: item.isDGproduct,
      "Master Code": item.masterCode,
      "Master Name": item.masterName,
      "Product Category": item.productCategory,
      "Case Size": item.caseSize,
      "Sub Category": item.subCategory,
      "Unit Size": item.unitSize,
    };
    preparetk.push(tkobj);

    for (const comp of item.competitiveProduct ?? []) {
      const compObj: Record<string, unknown> = {
        "DG Product Name": item.productName,
        "DG Master Code": item.masterCode,
        BRAND: comp.BRAND ?? comp.brand,
        "Case Size": comp.caseSize,
        isDGproduct: comp.isDGproduct,
        "Master Code": comp.masterCode,
        "Master Name": comp.masterName,
        "Product Category": comp.productCategory,
        "Product Name": comp.productName,
        "Product Code": comp.productCode,
        "Sub Category": comp.subCategory,
        "Unit Size": comp.unitSize,
      };
      prepareComp.push(compObj);
    }
  }

  return { preparetk, prepareComp };
}
