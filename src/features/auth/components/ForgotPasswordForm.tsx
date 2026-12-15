"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getErrorMessage } from "@/shared/lib/errors";
import InputField from "@/shared/ui/InputField";
import { forgotPasswordApi } from "@/features/auth/api/auth.api";

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);

    const value = email.trim().toLowerCase();
    if (!value.includes("@")) return setErr("Ingresa un correo válido.");

    try {
      setLoading(true);
      const res = await forgotPasswordApi({ email: value });
      setMsg(res.message || "Si el correo existe, te enviamos un enlace de recuperación.");
      setEmail("");
    } catch (e: unknown) {
      setErr(getErrorMessage(e, "No se pudo enviar el correo."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F8F8] px-4">
      <div className="w-full max-w-[480px] bg-white rounded-[28px] p-10 shadow-[0_18px_80px_rgba(0,0,0,0.2)]">
        <h2 className="text-[22px] font-semibold text-[#151415] mb-2">Recuperar contraseña</h2>
        <p className="text-[13px] text-gray-500 mb-6">
          Ingresa tu correo electrónico y te enviaremos un enlace para restablecerla.
        </p>

        <form onSubmit={submit} className="space-y-4">
          <div className="bg-[#F8F8F8] p-[6px] rounded-[22px]">
            <InputField
              type="email"
              placeholder="Correo electrónico"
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
            {loading ? "Enviando..." : "Enviar enlace"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/auth/login")}
            className="w-full text-center text-[13px] text-gray-600 hover:underline mt-2"
          >
            Volver a iniciar sesión
          </button>
        </form>
      </div>
    </div>
  );
}
