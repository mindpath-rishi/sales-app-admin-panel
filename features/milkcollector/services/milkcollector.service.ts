import { axiosInstance } from "@/core/lib/api/axios";
import { ENDPOINTS } from "@/core/lib/api/endpoints";
import { apiService } from "@/core/services/api.service";
import type {
  CalvedDownPayload,
  CollectionCreatePayload,
  CowItem,
  CowProductionReportParams,
  MilkCollectionFetchResponse,
  MilkCollectionUpdatePayload,
  MilkSupplyCreatePayload,
  MilkSupplyItem,
  MilkSupplyUpdatePayload,
  MilkcollectorDashboardResponse,
  OtherMilkCreatePayload,
  OtherMilkItem,
} from "@/features/milkcollector/types/milkcollector.types";

export async function getMilkcollectorDashboard(externalId: string) {
  return apiService.get<MilkcollectorDashboardResponse>(ENDPOINTS.user.milkcollectorDashboard, {
    params: { externalId },
  });
}

export async function listCows() {
  const res = await apiService.get<{ body?: CowItem[] }>(ENDPOINTS.milkCollection.listCows);
  return res?.body ?? [];
}

export async function createCollection(payload: CollectionCreatePayload) {
  return apiService.post<{ message?: string }>(ENDPOINTS.milkCollection.create, payload);
}

export async function fetchCollection(params: {
  fromDate: string;
  toDate: string;
  externalId?: string;
  searchKey?: string;
  skip?: number;
  limit?: number;
}) {
  return apiService.get<MilkCollectionFetchResponse>(ENDPOINTS.milkCollection.fetch, { params });
}

export async function updateCollection(payload: MilkCollectionUpdatePayload) {
  const res = await axiosInstance.patch<{ message?: string }>(ENDPOINTS.milkCollection.update, payload);
  return res.data;
}

export async function createOtherMilk(payload: OtherMilkCreatePayload) {
  return apiService.post<{ message?: string }>(ENDPOINTS.milkCollection.createOther, payload);
}

export async function fetchOtherMilk(params: {
  fromDate: string;
  toDate: string;
  externalId?: string;
}) {
  const res = await apiService.get<{ body?: OtherMilkItem[] }>(ENDPOINTS.milkCollection.fetchOther, {
    params,
  });
  return res?.body ?? [];
}

export async function addCalvedDown(payload: CalvedDownPayload) {
  return apiService.post<{ message?: string }>(ENDPOINTS.milkCollection.calvedDown, payload);
}

export async function createMilkSupply(payload: MilkSupplyCreatePayload) {
  return apiService.post<{ message?: string }>(ENDPOINTS.milkCollection.createMilkSupply, payload);
}

export async function listMilkSupply(params: {
  fromDate?: string;
  toDate?: string;
  skip?: number;
  limit?: number;
}) {
  const res = await apiService.get<{ body?: MilkSupplyItem[] | { data?: MilkSupplyItem[] }[] }>(
    ENDPOINTS.milkCollection.listMilkSupply,
    { params },
  );
  if (Array.isArray(res?.body)) {
    const first = res.body[0] as { data?: MilkSupplyItem[] } | MilkSupplyItem | undefined;
    if (first && typeof first === "object" && "data" in first && Array.isArray(first.data)) {
      return first.data;
    }
    return res.body as MilkSupplyItem[];
  }
  return [];
}

export async function updateMilkSupply(id: string, payload: MilkSupplyUpdatePayload) {
  const res = await axiosInstance.patch<{ message?: string }>(
    ENDPOINTS.milkCollection.updateMilkSupply(id),
    payload,
  );
  return res.data;
}

export async function getCowProductionReport(params: CowProductionReportParams) {
  return apiService.get<{ body?: Record<string, unknown> }>(ENDPOINTS.milkCollection.report, {
    params,
  });
}

export async function exportCowProductionReport(params: CowProductionReportParams): Promise<ArrayBuffer> {
  const res = await axiosInstance.get<ArrayBuffer>(ENDPOINTS.milkCollection.report, {
    params: { ...params, responseType: "EXCEL" },
    responseType: "arraybuffer",
  });
  return res.data;
}

export async function addCow(payload: { cowId: string; cowName?: string; createdAt: string }) {
  return apiService.post<{ message?: string }>(ENDPOINTS.milkCollection.addCow, payload);
}

export async function bulkAddCow(file: File) {
  const formData = new FormData();
  formData.append("cowBulkUpload", file);
  const res = await axiosInstance.post<{ message?: string }>(ENDPOINTS.milkCollection.bulkAddCow, formData, {
    headers: { "Content-Type": false },
  });
  return res.data;
}
