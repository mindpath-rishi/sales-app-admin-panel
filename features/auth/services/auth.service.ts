import { apiService } from "@/core/services/api.service";
import { ENDPOINTS } from "@/core/lib/api/endpoints";

export type LoginCredentials = {
  userLoginId: string;
  password: string;
};

/** Backend user details from user/authenticate (matches Angular UserDetails) */
export type UserDetails = {
  _id: string;
  userType: string;
  externalId: string;
  name: string;
  userLoginId: string;
  token: string;
  [key: string]: unknown;
};

/** Raw response shape from user/authenticate */
type LoginApiResponse = {
  status?: number;
  body?: UserDetails[];
};

const ALLOWED_USER_TYPES = ["ADMINHO", "SALESMAN", "SALESMANAGER", "MCM", "MILKCOLLECTOR"] as const;

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: UserDetails;
  details: UserDetails;
};

export type RefreshResponse = {
  accessToken: string;
};

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const res = await apiService.post<LoginApiResponse>(ENDPOINTS.auth.login, credentials);
  const details = res?.body?.[0];
  if (!details?.token) {
    throw new Error("Invalid login response");
  }
  if (!ALLOWED_USER_TYPES.includes(details.userType as (typeof ALLOWED_USER_TYPES)[number])) {
    throw new Error("You're not Authorized");
  }
  return {
    accessToken: details.token,
    refreshToken: details.token,
    user: details,
    details,
  };
}

export async function refreshToken(refreshToken: string): Promise<RefreshResponse> {
  return apiService.post<RefreshResponse>(ENDPOINTS.auth.refresh, { refreshToken });
}
