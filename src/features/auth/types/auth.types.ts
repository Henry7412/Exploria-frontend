export type AuthUser = {
  names: string;
  lastNames?: string;
  email?: string | null;
  phoneNumber?: string | null;
  picture?: string | null;
};

export type RegisterPayload = {
  names: string;
  lastNames: string;
  emailOrPhone: string;
  password: string;
};

export type RegisterUserResponse = {
  _id: string;
  names: string;
  lastNames: string;
  email: string | null;
  phoneNumber: string | null;
  createdAt: string;
};

export type LoginPayload = {
  emailOrPhone: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken?: string;
  user: {
    names: string;
    lastNames: string;
    email: string | null;
    phoneNumber: string | null;
    picture?: string | null;
  };
};

export type ForgotPasswordPayload = {
  email: string;
};

export type ResetPasswordPayload = {
  token: string;
  newPassword: string;
};
