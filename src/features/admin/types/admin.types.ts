export type PaginationMeta = {
  page: number;
  pageSize: number;
  total: number;
};

export type AdminUserRow = {
  _id: string;
  username: string | null;
  names: string;
  lastNames: string;
  email: string | null;
  phoneNumber: string | null;
  role: "USER" | "ADMIN";
  active: boolean;
  availableCredits: number;
  pendingCredits: number;
  createdAt: string;
};

export type AdminCreditOrderRow = {
  user: {
    _id: string;
    names: string;
    lastNames: string;
  };
  credit: {
    creditId: string;
    quantity: number;
    createdAt: string;
    updatedAt: string | null;
    payment: "REQUESTED" | "PAID" | "CANCELED" | null;
    orderCode: string;
  };
  package: {
    name?: string;
  };
};

export type AdminSubscriptionRow = {
  user: {
    _id: string;
    names: string;
    lastNames: string;
    picture: string | null;
  };
  plan: string | null;
  subscription: {
    subscriptionId: string;
    status: string;
    startDate: string;
    endDate: string | null;
    amount: number;
    orderCode: string | null;
    payment: "REQUESTED" | "PAID" | "CANCELED" | null;
  };
};

export type CoinType = "PEN" | "USD" | "EUR";

export type AdminPackageRow = {
  _id: string;
  name: string;
  credits: number;
  coin: CoinType;
  amount: number;
  createdAt: string;
  disable: boolean;
};

export type AdminPackagePayload = {
  name: string;
  credits: number;
  amount: number;
  coin: CoinType;
};

export type ChatMetricLogRow = {
  _id?: string;
  channel?: string;
  responseTimeMs?: number;
  resolved?: boolean;
  hasImage?: boolean;
  model?: string;
  modelUsed?: string;
  errorCode?: string | null;
  isError?: boolean;
  createdAt?: string;
  userText?: string;
  user?: {
    names?: string;
    lastNames?: string;
    username?: string | null;
  } | null;
};
