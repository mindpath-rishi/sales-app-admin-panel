export type ProductItem = {
  _id: string;
  parentCategoryId: string;
  categoryId: string; // child category id
  name: string;
  productCode?: string;
  productSysCode?: string;
  priceType?: string;
  price: number;
  packType?: string;
  netWeight: number;
  currentCaseSize: number;
  unit?: string;
  lastUpdatedAt?: number | string;
  status?: string;
  isFocusedPack?: string;
  [key: string]: unknown;
};

export type ProductListParams = {
  skip: number;
  limit: number;
  requestType: string;
  search?: string;
  /** Pass `admin` for dashboard parity with Angular so disabled products are included. */
  userType?: string;
};

export type PagedBodyItem<T> = {
  data: T[];
  totalCounts: number[];
};

export type PagedResponse<T> = {
  status?: number;
  body: PagedBodyItem<T>[];
};

export type CreateProductPayload = {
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
  priceType: string;
  lastUpdatedAt: number | string;
  isFocusedPack?: string;
};

export type UpdateProductPayload = {
  productId: string;
  name: string;
  price: number;
  productCode: string;
  productSysCode: string;
  parentCategoryId?: string;
  categoryId?: string;
  isFocusedPack?: string;
};

/** Rows returned by `GET /product/import/product` for focused-pack Excel export. */
export type FocusedPackImportRow = {
  productCode: string;
  productName: string;
  masterCode: string;
  masterName: string;
  isFocusedPack: string;
};

