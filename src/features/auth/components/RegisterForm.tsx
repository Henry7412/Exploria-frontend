"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Zap } from "lucide-react";
import { useI18n } from "@/shared/i18n";
import { getErrorMessage } from "@/shared/lib/errors";
import InputField from "@/shared/ui/InputField";
import { registerApi } from "@/features/auth/api/auth.api";
import { useAuth } from "@/features/auth/context/AuthContext";
import type { RegisterPayload } from "@/features/auth/types/auth.types";

const USERNAME_REGEX = /^[a-z0-9._-]{3,30}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Props = {
  redirectTo?: string;
  onOpenLogin?: () => void;
  onClose?: () => void;
};

type WelcomeState = {
  firstName: string;
  username: string;
  welcomeCredits: number;
  autoLoggedIn: boolean;
};

export default function RegisterForm({ redirectTo = "/", onOpenLogin, onClose }: Props) {
  const router = useRouter();
  const { login } = useAuth();
  const { messages, format } = useI18n();
  const t = messages.auth.register;

  const [form, setForm] = useState<RegisterPayload>({
    names: "",
    lastNames: "",
    username: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [welcome, setWelcome] = useState<WelcomeState | null>(null);

  const onChange = (key: keyof RegisterPayload) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const validate = () => {
    if (form.names.trim().length < 3) return t.errNames;
    if (form.lastNames.trim().length < 3) return t.errLastNames;
    const cleanUsername = form.username.trim().toLowerCase();
    if (!USERNAME_REGEX.test(cleanUsername)) return t.errUsername;
    const cleanEmail = form.email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) return t.errEmail;
    if (form.password.trim().length < 6) return t.errPassword;
    return null;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validate();
    if (validationError) return setError(validationError);

    const cleanNames = form.names.trim();
    const cleanLastNames = form.lastNames.trim();
    const cleanUsername = form.username.trim().toLowerCase();
    const cleanEmail = form.email.trim().toLowerCase();

    try {
      setLoading(true);

      const resp = await registerApi({
        names: cleanNames,
        lastNames: cleanLastNames,
        username: cleanUsername,
        email: cleanEmail,
        password: form.password,
      });

      const data = resp?.data;
      let autoLoggedIn = false;

      if (data?.accessToken) {
        login(
          data.accessToken,
          {
            username: data.username ?? cleanUsername,
            names: data.names || cleanNames,
            lastNames: data.lastNames || cleanLastNames,
          },
          data.refreshToken
        );
        autoLoggedIn = true;
      }

      setForm({ names: "", lastNames: "", username: "", email: "", password: "" });
      setWelcome({
        firstName: (data?.names || cleanNames).split(/\s+/)[0] || cleanNames,
        username: data?.username ?? cleanUsername,
        welcomeCredits: data?.welcomeCredits ?? 0,
        autoLoggedIn,
      });
    } catch (err: unknown) {
      setError(getErrorMessage(err, t.errGeneric));
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    if (welcome?.autoLoggedIn) {
      if (onClose) {
        onClose();
      } else {
        router.push(redirectTo);
      }
      return;
    }

    if (onOpenLogin) {
      onOpenLogin();
    } else {
      router.push("/auth/login");
    }
  };

  if (welcome) {
    return (
      <div className="w-full text-center py-2">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <h1 className="text-[24px] font-extrabold text-[#151415] leading-tight">
          {format(t.welcomeTitle, { firstName: welcome.firstName })}
        </h1>

        <p className="text-sm text-black/65 mt-2 max-w-[90%] mx-auto">
          {welcome.autoLoggedIn
            ? format(t.welcomeAuto, { username: welcome.username })
            : format(t.welcomeCreated, { username: welcome.username })}
        </p>

        {welcome.welcomeCredits > 0 && (
          <div className="mt-6 rounded-2xl border border-neutral-200 bg-white px-5 py-4 shadow-[0_6px_20px_rgba(0,0,0,0.05)]">
            <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-neutral-100 px-3.5 py-1.5 text-[13px] font-bold text-[#151415]">
              <Zap className="h-4 w-4 text-amber-500" />
              <span>{format(t.welcomeCreditsBadge, { count: welcome.welcomeCredits })}</span>
            </div>
            <p className="mt-2.5 text-[12.5px] text-neutral-600 leading-relaxed">
              {t.welcomeCreditsDesc}
            </p>
          </div>
        )}

        <div className="flex justify-center pt-6">
          <button
            type="button"
            onClick={handleContinue}
            style={{
              width: 240,
              height: 44,
              borderRadius: 16,
              border: "1px solid rgba(0,0,0,0.20)",
            }}
            className="bg-[#FE6E3C] text-white font-semibold text-[14px] hover:opacity-95 transition cursor-pointer"
          >
            {welcome.autoLoggedIn ? t.startExploring : t.loginNow}
          </button>
        </div>
      </div>
    );
  }

  const fieldWrap = "bg-[#F8F8F8] p-[6px] rounded-[22px]";

  return (
    <div className="w-full">
      <div className="text-center mb-7">
        <h1 className="text-[26px] font-extrabold text-[#FE6E3C]">{t.title}</h1>
        <p className="text-sm text-black/70 mt-2 max-w-[90%] mx-auto">{t.subtitle}</p>
      </div>

      {error && (
        <p className="text-center text-[13px] text-red-600 font-medium -mt-2 mb-3">{error}</p>
      )}

      <form onSubmit={onSubmit} className="flex flex-col gap-4 sm:gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div className={fieldWrap}>
            <InputField
              value={form.names}
              onChange={onChange("names")}
              placeholder={t.namesPlaceholder}
            />
          </div>
          <div className={fieldWrap}>
            <InputField
              value={form.lastNames}
              onChange={onChange("lastNames")}
              placeholder={t.lastNamesPlaceholder}
            />
          </div>
        </div>

        <div className={fieldWrap}>
          <InputField
            value={form.username}
            onChange={onChange("username")}
            placeholder={t.usernamePlaceholder}
          />
        </div>

        <div className={fieldWrap}>
          <InputField
            type="email"
            value={form.email}
            onChange={onChange("email")}
            placeholder={t.emailPlaceholder}
          />
        </div>

        <div className={fieldWrap}>
          <InputField
            type="password"
            value={form.password}
            onChange={onChange("password")}
            placeholder={t.passwordPlaceholder}
          />
        </div>

        <div className="flex justify-center pt-2">
          <button
            type="submit"
            disabled={loading}
            style={{
              width: 220,
              height: 44,
              borderRadius: 16,
              border: "1px solid rgba(0,0,0,0.30)",
            }}
            className="bg-[#FE6E3C] text-white font-semibold text-[14px] hover:opacity-95 disabled:opacity-60 transition"
          >
            {loading ? t.submittingBtn : t.submitBtn}
          </button>
        </div>

        <p className="text-sm text-black/60 text-center pt-1">
          {t.hasAccount}{" "}
          <button
            type="button"
            onClick={onOpenLogin}
            className="text-[#FE6E3C] font-semibold hover:underline transition bg-transparent border-none outline-none"
            style={{ padding: 0 }}
          >
            {t.loginLink}
          </button>
        </p>
      </form>
    </div>
  );
}
