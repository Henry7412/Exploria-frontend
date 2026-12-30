export type UserRole = "USER" | "ADMIN";

export type AuthUser = {
  username?: string | null;
  names: string;
  lastNames?: string;
  email?: string | null;
  phoneNumber?: string | null;
  picture?: string | null;
  role?: UserRole;
};

export type RegisterPayload = {
  names: string;
  lastNames: string;
  username: string;
  email: string;
  password: string;
};

export type RegisterUserResponse = {
  _id: string;
  username: string | null;
  names: string;
  lastNames: string;
  email: string | null;
  phoneNumber: string | null;
  welcomeCredits?: number;
  accessToken?: string;
  refreshToken?: string;
  createdAt: string;
};

export type LoginPayload = {
  identifier: string;
  password: string;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken?: string;
  user: {
    username?: string | null;
    names: string;
    lastNames: string;
    email: string | null;
    phoneNumber: string | null;
    picture?: string | null;
    role?: UserRole;
  };
};

export type ForgotPasswordPayload = {
  email: string;
};

export type ResetPasswordPayload = {
  token: string;
  newPassword: string;
};
