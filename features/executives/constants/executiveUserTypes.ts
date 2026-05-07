export const EXECUTIVE_USER_TYPE_VALUES = [
  "SALESMAN",
  "SALESMANAGER",
  "PRICEEXECUTIVE",
  "MCE",
  "MCM",
] as const;

export type ExecutiveUserTypeValue = (typeof EXECUTIVE_USER_TYPE_VALUES)[number];

/** Angular create-form labels (users.component.html) */
export const EXECUTIVE_USER_TYPE_CREATE_OPTIONS: {
  value: ExecutiveUserTypeValue;
  label: string;
}[] = [
  { value: "SALESMAN", label: "Sales Man" },
  { value: "SALESMANAGER", label: "Sales Manager" },
  { value: "PRICEEXECUTIVE", label: "Price Executive" },
  { value: "MCE", label: "Milk Collection Executive" },
  { value: "MCM", label: "Milk Collection Manager" },
];
