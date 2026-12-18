import type { ISOStringFormat } from "date-fns";

export type Meta = {
  page: number;
  totaPage: number;
  totalItem: number;
};

export type ValidationError = {
  field: string;
  messages: string[];
};

export type ErrorInfo = {
  code: string;
  message: string;
  validationErr?: ValidationError;
  details?: ValidationError[];
};

export class ApiErrorResponse extends Error {
  status: boolean;
  error?: ErrorInfo | null;
  timestamp: ISOStringFormat | string;
  httpStatus?: number;

  constructor(
    status: boolean,
    error: ErrorInfo | null,
    timestamp: ISOStringFormat | string,
    httpStatus?: number
  ) {
    super(error?.message);

    this.error = error;
    this.status = status;
    this.timestamp = timestamp;
    this.httpStatus = httpStatus;

    Object.setPrototypeOf(this, ApiErrorResponse.prototype);
  }
}

export interface ApiSuccessResponse<T> {
  status: boolean;
  data: T;
  meta?: Meta;
  timestamp: ISOStringFormat | string;
}


