"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/shared/i18n";
import { getErrorMessage } from "@/shared/lib/errors";
import InputField from "@/shared/ui/InputField";
import { forgotPasswordApi } from "@/features/auth/api/auth.api";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const { messages } = useI18n();
  const t = messages.auth.forgot;

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);

    const value = email.trim().toLowerCase();
    if (!value.includes("@")) return setErr(t.errEmail);

    try {
      setLoading(true);
      const res = await forgotPasswordApi({ email: value });
      setMsg(res.message || t.successFallback);
      setEmail("");
    } catch (e: unknown) {
      setErr(getErrorMessage(e, t.errSend));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F8F8] px-4">
      <div className="w-full max-w-[480px] bg-white rounded-[28px] p-10 shadow-[0_18px_80px_rgba(0,0,0,0.2)]">
        <h2 className="text-[22px] font-semibold text-[#151415] mb-2">{t.title}</h2>
        <p className="text-[13px] text-gray-500 mb-6">{t.subtitle}</p>

        <form onSubmit={submit} className="space-y-4">
          <div className="bg-[#F8F8F8] p-[6px] rounded-[22px]">
            <InputField
              type="email"
              placeholder={t.emailPlaceholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {err && <p className="text-[13px] text-red-600">{err}</p>}
          {msg && <p className="text-[13px] text-green-700">{msg}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-[46px] rounded-[22px] bg-[#FE6E3C] text-white font-medium text-[14px] hover:opacity-95 disabled:opacity-60"
          >
            {loading ? t.submittingBtn : t.submitBtn}
          </button>

          <button
            type="button"
            onClick={() => router.push("/auth/login")}
            className="w-full text-center text-[13px] text-gray-600 hover:underline mt-2"
          >
            {t.backToLogin}
          </button>
        </form>
      </div>
    </div>
  );
}
