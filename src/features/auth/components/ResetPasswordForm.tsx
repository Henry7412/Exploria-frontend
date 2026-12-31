"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useI18n } from "@/shared/i18n";
import { getErrorMessage } from "@/shared/lib/errors";
import { resetPasswordApi } from "@/features/auth/api/auth.api";

export default function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { messages } = useI18n();
  const t = messages.auth.reset;

  const token = useMemo(() => params.get("token"), [params]);

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);

    if (!token) {
      setErr(t.errToken);
      return;
    }

    if (password.trim().length < 6) {
      setErr(t.errPassword);
      return;
    }

    try {
      setLoading(true);
      await resetPasswordApi({ token, newPassword: password.trim() });
      setMsg(t.success);
      setTimeout(() => router.push("/"), 1500);
    } catch (e: unknown) {
      setErr(getErrorMessage(e, t.errChange));
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return <p className="text-center mt-20">{t.errToken}</p>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F8F8]">
      <form onSubmit={submit} className="bg-white p-10 rounded-2xl shadow-xl w-full max-w-md">
        <h1 className="text-xl font-bold text-center text-[#FE6E3C]">{t.title}</h1>

        {err && <p className="text-red-600 text-sm mt-3">{err}</p>}
        {msg && <p className="text-green-600 text-sm mt-3">{msg}</p>}

        <input
          type="password"
          placeholder={t.passwordPlaceholder}
          className="w-full mt-6 px-4 py-3 rounded-lg border"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={loading}
          autoComplete="new-password"
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full bg-[#FE6E3C] text-white py-3 rounded-lg font-semibold disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {loading ? t.submittingBtn : t.submitBtn}
        </button>
      </form>
    </div>
  );
}
