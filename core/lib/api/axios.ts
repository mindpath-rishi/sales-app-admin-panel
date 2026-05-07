import Axios from "axios";
import { setupInterceptors } from "./interceptors";

const baseURL =
  typeof window !== "undefined"
    ? process.env.NEXT_PUBLIC_API_BASE_URL || "/api"
    : process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3000/api";

export const axiosInstance = Axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

setupInterceptors(axiosInstance);
