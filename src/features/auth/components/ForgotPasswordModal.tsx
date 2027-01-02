"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/shared/i18n";
import { getErrorMessage } from "@/shared/lib/errors";
import InputField from "@/shared/ui/InputField";
import { forgotPasswordApi } from "@/features/auth/api/auth.api";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function ForgotPasswordModal({ open, onClose }: Props) {
  const { messages } = useI18n();
  const t = messages.auth.forgot;

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  if (!open) return null;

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

  const fieldWrap = "bg-[#F8F8F8] p-[6px] rounded-[22px]";

  return (
    <>
      <div className="fixed inset-0 bg-black/90 z-[150]" onClick={onClose} />

      <div
        className="fixed z-[155] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-24px)] max-w-[500px] max-h-[90dvh] overflow-y-auto bg-[#F8F8F8] rounded-[24px] sm:rounded-[28px] shadow-[0_30px_120px_rgba(0,0,0,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label={messages.orderModal.closeAria}
          className="absolute top-[16px] right-[16px] w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/10 border-none cursor-pointer"
        >
          <X className="w-[20px] h-[20px] text-[#FE6E3C]" />
        </button>

        <div className="px-6 py-9 sm:px-11 sm:py-11">
          <div className="text-center mb-7">
            <h1 className="text-[24px] font-extrabold text-[#FE6E3C]">{t.title}</h1>
            <p className="text-sm text-black/70 mt-2 max-w-[90%] mx-auto">{t.subtitle}</p>
          </div>

          {err && <p className="text-center text-[13px] text-red-600 font-medium -mt-2">{err}</p>}
          {msg && (
            <p className="text-center text-[13px] text-emerald-600 font-medium -mt-2">{msg}</p>
          )}

          <form onSubmit={submit} className="flex flex-col gap-6 mt-6">
            <div className={fieldWrap}>
              <InputField
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailPlaceholder}
              />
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
                {loading ? t.submittingBtn : t.submitBtn.toUpperCase()}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
