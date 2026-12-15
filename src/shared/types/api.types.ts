export type ApiEnvelope<T = unknown> = {
  success?: boolean;
  message?: string;
  status?: string;
  data?:
    | T
    | {
        message?: string;
        data?: T;
      };
};

export type Pagination = {
  page: number;
  pageSize: number;
  total: number;
};
