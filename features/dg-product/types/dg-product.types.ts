export type DgCompProductItem = {
  _id?: string;
  caseSize: number | string;
  competitiveProduct?: DgCompProductItem[];
  masterCode: string;
  masterName: string;
  productCategory: string;
  productCode?: string;
  productName: string;
  subCategory: string;
  unitSize: string;
  brand?: string;
  BRAND?: string;
  /** Backend / Angular list field for DG line vs comp */
  isDGproduct?: string;
  [key: string]: unknown;
};

export type DgProductListParams = {
  skip: string;
  limit: string;
  requestType: string;
  searchKeyword?: string;
  subCategory?: string;
  parentCategoryName?: string;
  brand?: string;
  isRequestForFile?: boolean;
};

type PagedBodyItem<T> = {
  data: T[];
  totalCounts: number[];
};

export type PagedResponse<T> = {
  status?: number;
  body: PagedBodyItem<T>[];
  message?: string;
  [key: string]: unknown;
};

export type CreateDgProductPayload = {
  product: DgCompProductItem;
};

export type CreateCompProductPayload = {
  masterCode: string;
  tkProductCode: string;
  product: DgCompProductItem;
};
