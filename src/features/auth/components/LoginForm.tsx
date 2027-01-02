"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/shared/i18n";
import { getErrorMessage } from "@/shared/lib/errors";
import { getJwtRole } from "@/shared/lib/storage";
import InputField from "@/shared/ui/InputField";
import { useToast } from "@/shared/ui/ToastProvider";
import { loginApi } from "@/features/auth/api/auth.api";
import { useAuth } from "@/features/auth/context/AuthContext";
import type { LoginPayload } from "@/features/auth/types/auth.types";

type Props = {
  onOpenRegister: () => void;
  onClose: () => void;
  onOpenForgot: () => void;
  redirectTo?: string | null;
};

export default function LoginForm({
  onOpenRegister,
  onClose,
  onOpenForgot,
  redirectTo = null,
}: Props) {
  const router = useRouter();
  const { login } = useAuth();
  const { showToast } = useToast();
  const { messages, format } = useI18n();
  const t = messages.auth.login;
  const toastCopy = messages.auth.toast;

  const [form, setForm] = useState<LoginPayload>({
    identifier: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onChange = (key: keyof LoginPayload) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const validate = () => {
    if (!form.identifier.trim()) return t.errIdentifier;
    if (form.password.trim().length < 6) return t.errPassword;
    return null;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validate();
    if (validationError) return setError(validationError);

    try {
      setLoading(true);
      const resp = await loginApi({
        identifier: form.identifier.trim().toLowerCase(),
        password: form.password,
      });

      const resolvedRole = resp.user.role ?? getJwtRole(resp.accessToken) ?? "USER";

      login(
        resp.accessToken,
        {
          username: resp.user.username ?? null,
          names: resp.user.names,
          lastNames: resp.user.lastNames,
          role: resolvedRole,
        },
        resp.refreshToken
      );

      const firstName = (resp.user.names ?? "").trim().split(/\s+/)[0] || resp.user.username || "";
      showToast({
        title: format(toastCopy.loginSuccessTitle, { firstName }),
        description:
          resolvedRole === "ADMIN" ? toastCopy.loginAdminDesc : toastCopy.loginSuccessDesc,
        tone: "success",
      });

      onClose();
      if (resolvedRole === "ADMIN") {
        router.replace(redirectTo || "/admin");
      } else {
        const safeTarget =
          redirectTo && !redirectTo.startsWith("/admin") ? redirectTo : "/";
        router.push(safeTarget);
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err, t.errInvalid));
    } finally {
      setLoading(false);
    }
  };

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

      <form onSubmit={onSubmit} className="flex flex-col gap-6">
        <div className={fieldWrap}>
          <InputField
            value={form.identifier}
            onChange={onChange("identifier")}
            placeholder={t.identifierPlaceholder}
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

        <div className="flex justify-center mt-1 mb-3">
          <button
            type="button"
            className="text-sm text-[#FE6E3C] font-medium hover:underline transition bg-transparent border-none outline-none"
            style={{ padding: 0 }}
            onClick={onOpenForgot}
          >
            {t.forgotLink}
          </button>
        </div>

        <div className="flex justify-center pt-1">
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
          {t.noAccount}{" "}
          <button
            type="button"
            onClick={onOpenRegister}
            className="text-[#FE6E3C] font-semibold hover:underline transition bg-transparent border-none outline-none"
            style={{ padding: 0 }}
          >
            {t.registerLink}
          </button>
        </p>
      </form>
    </div>
  );
}
