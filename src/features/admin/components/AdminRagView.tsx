"use client";

import { useState } from "react";
import { BookOpen, FilePlus2, Sparkles } from "lucide-react";
import { getErrorMessage } from "@/shared/lib/errors";
import { upsertRagDocument } from "@/features/admin/api/admin.api";
import AdminToast from "./AdminToast";

const RAG_TEMPLATES = [
  {
    label: "Destino turístico",
    id: "destino-barranco-puente-suspiros",
    text: "Destino: Puente de los Suspiros (Barranco, Lima).\nHorario recomendado: Atardecer (17:00 a 19:30).\nEntrada: Gratuita.\nQué hacer: Cruzar el puente de madera, bajar por la Bajada de Baños hasta el mirador del mar y visitar cafés locales cercanos.",
  },
  {
    label: "Restaurante / Gastronomía",
    id: "gastronomia-ceviche-miraflores",
    text: "Recomendación gastronómica: Ceviche clásico limeño en Miraflores.\nHorario ideal: Almuerzo (12:00 a 16:00, cuando la pesca es más fresca).\nPrecio referencial: S/ 45 a S/ 75 por plato.\nAcompañamiento sugerido: Chicha morada helada o chilcano de pisco.",
  },
  {
    label: "Consejo de transporte",
    id: "transporte-aeropuerto-miraflores",
    text: "Transporte desde el Aeropuerto Jorge Chávez hacia Miraflores o Barranco.\nTiempo estimado: 45 a 75 minutos según tráfico.\nOpciones seguras: Bus oficial Airport Express Lima o taxis autorizados dentro del terminal.",
  },
];

type RecentDoc = {
  id: string;
  preview: string;
  savedAt: string;
};

export default function AdminRagView() {
  const [docId, setDocId] = useState("");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [recentDocs, setRecentDocs] = useState<RecentDoc[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = docId.trim().toLowerCase().replace(/\s+/g, "-");
    const cleanText = text.trim();

    if (!cleanId) {
      setError("Ingresa un identificador único para el documento (ej. destino-museo-larco).");
      return;
    }
    if (cleanText.length < 20) {
      setError("Escribe al menos 20 caracteres de información útil para ExplorIA.");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      await upsertRagDocument(cleanId, cleanText);
      setSuccess(`Documento "${cleanId}" indexado correctamente en Redis Vector Store.`);
      setRecentDocs((prev) => [
        {
          id: cleanId,
          preview: cleanText.slice(0, 120) + (cleanText.length > 120 ? "..." : ""),
          savedAt: new Date().toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }),
        },
        ...prev.filter((d) => d.id !== cleanId).slice(0, 7),
      ]);
      setDocId("");
      setText("");
    } catch (e: unknown) {
      setError(getErrorMessage(e, "No se pudo indexar el documento RAG."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-8 space-y-5">
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-start gap-3 mb-5">
            <div className="h-10 w-10 rounded-xl bg-[#FE6E3C]/10 text-[#FE6E3C] flex items-center justify-center shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[16px] font-extrabold text-[#151415]">
                Ingestar o actualizar conocimiento turístico (RAG)
              </h2>
              <p className="text-[13px] text-neutral-600 mt-0.5">
                Todo texto guardado aquí genera embeddings con Gemini y queda disponible de
                inmediato para que ExplorIA responda con datos reales y actualizados.
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
              {error}
            </div>
          )}

          <AdminToast message={success} variant="success" onClose={() => setSuccess(null)} />

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <label className="block text-[12px] font-semibold text-neutral-700 mb-1.5">
                ID del documento (si ya existe, lo actualiza)
              </label>
              <input
                type="text"
                required
                value={docId}
                onChange={(e) => setDocId(e.target.value)}
                placeholder="ej. destino-huaca-pucllana"
                className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50/70 px-3.5 text-[13.5px] font-mono text-[#151415] outline-none focus:border-[#FE6E3C] focus:bg-white transition"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[12px] font-semibold text-neutral-700">
                  Contenido de conocimiento
                </label>
                <span className="text-[11.5px] text-neutral-400">{text.length} caracteres</span>
              </div>
              <textarea
                rows={10}
                required
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Describe el lugar, horarios, precios referenciales, distrito y recomendaciones prácticas..."
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 text-[13.5px] text-[#151415] leading-relaxed outline-none focus:border-[#FE6E3C] focus:bg-white transition resize-y"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="h-10 px-5 rounded-xl bg-[#FE6E3C] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 hover:opacity-95 disabled:opacity-50 cursor-pointer shadow-xs"
              >
                <FilePlus2 className="h-4 w-4" />
                <span>{saving ? "Indexando en Redis..." : "Guardar en base RAG"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Columna derecha: plantillas y últimos guardados */}
      <div className="lg:col-span-4 space-y-5">
        <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-[#FE6E3C]" />
            <h3 className="text-[14px] font-bold text-[#151415]">Plantillas rápidas</h3>
          </div>
          <p className="text-[12px] text-neutral-500 mb-3">
            Haz clic en una plantilla para precargar una estructura clara y editarla:
          </p>
          <div className="space-y-2">
            {RAG_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  setDocId(tpl.id);
                  setText(tpl.text);
                  setError(null);
                }}
                className="w-full text-left rounded-xl border border-neutral-200 bg-neutral-50/60 px-3.5 py-2.5 hover:border-[#FE6E3C] hover:bg-[#FE6E3C]/[0.04] transition cursor-pointer"
              >
                <p className="text-[13px] font-semibold text-[#151415]">{tpl.label}</p>
                <p className="text-[11px] font-mono text-neutral-500 truncate mt-0.5">{tpl.id}</p>
              </button>
            ))}
          </div>
        </div>

        {recentDocs.length > 0 && (
          <div className="rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs">
            <h3 className="text-[14px] font-bold text-[#151415] mb-3">
              Indexados en esta sesión
            </h3>
            <div className="space-y-2.5">
              {recentDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-xl border border-neutral-100 bg-neutral-50/70 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-mono font-semibold text-[#151415] truncate">
                      {doc.id}
                    </span>
                    <span className="text-[11px] text-neutral-400 shrink-0">{doc.savedAt}</span>
                  </div>
                  <p className="mt-1 text-[12px] text-neutral-600 line-clamp-2">{doc.preview}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
