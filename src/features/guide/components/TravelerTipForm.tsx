"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import {
  INITIAL_TIP_ACTION_STATE,
  TRAVELER_TIP_CREATED_EVENT,
} from "@/features/guide/lib/tips.validation";
import { submitTravelerTipAction } from "@/features/guide/server/tips.actions";

function SubmitTipButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full sm:w-auto h-[44px] px-6 rounded-full bg-[#151415] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#FE6E3C] disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
    >
      {pending ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Publicando consejo...</span>
        </>
      ) : (
        <>
          <Send className="w-4 h-4" />
          <span>Publicar consejo</span>
        </>
      )}
    </button>
  );
}

export default function TravelerTipForm({ slug }: { slug: string }) {
  const [state, formAction] = useActionState(
    submitTravelerTipAction,
    INITIAL_TIP_ACTION_STATE
  );

  useEffect(() => {
    if (!state.ok || !state.createdTip) return;
    window.dispatchEvent(
      new CustomEvent(TRAVELER_TIP_CREATED_EVENT, {
        detail: state.createdTip,
      })
    );
  }, [state.ok, state.submittedAt, state.createdTip]);

  return (
    <form
      action={formAction}
      noValidate
      className="rounded-3xl border border-black/5 bg-white p-6 shadow-[0_14px_38px_rgba(0,0,0,0.05)] space-y-4"
    >
      <input type="hidden" name="slug" value={slug} />

      <div>
        <h3 className="text-[18px] font-extrabold text-[#151415]">
          Comparte tu consejo de viajero
        </h3>
        <p className="mt-1 text-[13px] text-neutral-600">
          Ayuda a otros visitantes con un horario ideal, mirador o recomendación práctica.
        </p>
      </div>

      {state.message && (
        <div
          role={state.ok ? "status" : "alert"}
          className={`rounded-2xl px-4 py-3 text-[13px] font-medium flex items-center gap-2 ${
            state.ok
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-red-50 border border-red-200 text-red-700"
          }`}
        >
          {state.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{state.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2">
          <label
            htmlFor="tip-author"
            className="block text-[12.5px] font-semibold text-[#151415] mb-1.5"
          >
            Tu nombre o apodo
          </label>
          <input
            id="tip-author"
            name="author"
            type="text"
            required
            maxLength={60}
            defaultValue={state.values.author}
            placeholder="Ej. Andrea M."
            aria-invalid={Boolean(state.errors.author)}
            className="w-full h-[42px] rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 text-[14px] text-[#151415] outline-none focus:border-[#FE6E3C] focus:bg-white transition"
          />
          {state.errors.author && (
            <p className="mt-1 text-[12px] text-red-600">{state.errors.author}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="tip-rating"
            className="block text-[12.5px] font-semibold text-[#151415] mb-1.5"
          >
            Calificación
          </label>
          <select
            id="tip-rating"
            name="rating"
            defaultValue={state.values.rating}
            aria-invalid={Boolean(state.errors.rating)}
            className="w-full h-[42px] rounded-xl border border-neutral-200 bg-neutral-50/70 px-3 text-[14px] text-[#151415] outline-none focus:border-[#FE6E3C] focus:bg-white transition"
          >
            <option value="5">5 estrellas — Imperdible</option>
            <option value="4">4 estrellas — Muy bueno</option>
            <option value="3">3 estrellas — Bueno</option>
            <option value="2">2 estrellas — Regular</option>
            <option value="1">1 estrella — Mejor evitar</option>
          </select>
          {state.errors.rating && (
            <p className="mt-1 text-[12px] text-red-600">{state.errors.rating}</p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="tip-text"
          className="block text-[12.5px] font-semibold text-[#151415] mb-1.5"
        >
          Tu recomendación práctica
        </label>
        <textarea
          id="tip-text"
          name="tip"
          rows={3}
          required
          maxLength={280}
          defaultValue={state.values.tip}
          placeholder="Ej. Llega antes del atardecer para tomar fotos sin mucha gente y aprovecha los cafés cercanos..."
          aria-invalid={Boolean(state.errors.tip)}
          className="w-full rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 text-[14px] text-[#151415] outline-none focus:border-[#FE6E3C] focus:bg-white transition resize-none"
        />
        {state.errors.tip && (
          <p className="mt-1 text-[12px] text-red-600">{state.errors.tip}</p>
        )}
      </div>

      <div className="pt-1 flex justify-end">
        <SubmitTipButton />
      </div>
    </form>
  );
}
