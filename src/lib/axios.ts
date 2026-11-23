import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios"
import { env } from "../config/env";
import { ApiErrorResponse, type ErrorInfo } from "../types/api-response";
import type { ISOStringFormat } from "date-fns";
import { paths } from "../config/path";

const axiosBaseConfig = {
  baseURL: env.BASE_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
};


export const publicApi = axios.create(axiosBaseConfig);
export const privateApi = axios.create(axiosBaseConfig);

type ApiErrorBody = Partial<Pick<ApiErrorResponse, "status" | "error" | "timestamp">> & {
  success?: boolean;
  errorInfo?: ErrorInfo;
};

function toErrorResponse(err: AxiosError<ApiErrorBody>): ApiErrorResponse {
  const response = err.response?.data;

  const success = response?.success ?? response?.status ?? false;
  const timestamp = (response?.timestamp ?? new Date().toISOString()) as ISOStringFormat;

  const errInfo = response?.errorInfo ?? response?.error ?? null;

  return new ApiErrorResponse(success, errInfo, timestamp, err.response?.status)
}


publicApi.interceptors.response.use(
  (response) => response,
  (err: AxiosError<ApiErrorBody>) => {
    if (!err.response) {
      const errInfo: ErrorInfo = {
        message: "network error",
        code: "NETWORK_ERROR"
      };
      return Promise.reject(
        new ApiErrorResponse(false, errInfo, new Date().toISOString() as ISOStringFormat)
      )
    }

    return Promise.reject(toErrorResponse(err))
  },
)

let refreshPromise: Promise<void> | null = null;
const MAX_RETRIES = 2;

privateApi.interceptors.response.use(
  (response) => response,
  async (err: AxiosError<ApiErrorBody>) => {

    const status = err.response?.status;
    type RetryRequest = InternalAxiosRequestConfig & {
      _retry?: number;
    };
    const originalRequest = err.config as RetryRequest | undefined;

    if (status === 401 && originalRequest && (originalRequest._retry ?? 0) < MAX_RETRIES) {
      originalRequest._retry = (originalRequest._retry ?? 0) + 1;

      try {
        if (!refreshPromise) {
          refreshPromise = publicApi
            .post("/auth/refresh-token")
            .then(() => undefined)
            .finally(() => {
              refreshPromise = null;
            });
        }

        await refreshPromise;

        return privateApi(originalRequest);
      } catch (errorRefresh) {
        if (axios.isAxiosError(errorRefresh) && errorRefresh.response?.status === 401) {
          window.location.href = paths.auth.login.path;
        }

        return Promise.reject(errorRefresh)
      }
    }

    if (!err.response) {
      const errInfo: ErrorInfo = {
        message: "network error",
        code: "NETWORK_ERROR"
      };
      return Promise.reject(
        new ApiErrorResponse(false, errInfo, new Date().toISOString() as ISOStringFormat)
      )
    }

    return Promise.reject(toErrorResponse(err))
  },
)



