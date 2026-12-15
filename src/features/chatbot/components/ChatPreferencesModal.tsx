"use client";

import type { Dispatch, SetStateAction } from "react";
import { X } from "lucide-react";
import { ProfessionalViewEnum, VoiceToneEnum } from "@/features/chatbot/constants/chat.enums";
import { PERSPECTIVE_LABELS, VOICE_TONE_LABELS } from "@/features/chatbot/constants/chat.labels";
import { toggleInArray } from "@/features/chatbot/lib/chat.mappers";
import type { ChatPreferencesForm } from "@/features/chatbot/types/chat.types";

type ChatPreferencesModalProps = {
  open: boolean;
  saving: boolean;
  canSave: boolean;
  isAuthenticated: boolean;
  prefsUserMode: boolean;
  prefs: ChatPreferencesForm;
  onChangeUserMode: (value: boolean) => void;
  onChangePrefs: Dispatch<SetStateAction<ChatPreferencesForm>>;
  onSave: () => void;
  onClose: () => void;
};

export default function ChatPreferencesModal({
  open,
  saving,
  canSave,
  isAuthenticated,
  prefsUserMode,
  prefs,
  onChangeUserMode,
  onChangePrefs,
  onSave,
  onClose,
}: ChatPreferencesModalProps) {
  if (!open) return null;

  const showGuestFields = !(isAuthenticated && prefsUserMode);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10000,
        background: "rgba(0,0,0,0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
      onClick={() => !saving && onClose()}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 520,
          maxWidth: "100%",
          borderRadius: 18,
          background: "#fff",
          boxShadow: "0 18px 50px rgba(0,0,0,0.20)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "14px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ fontWeight: 700 }}>Preferencias del chat</div>

          <button
            type="button"
            onClick={() => !saving && onClose()}
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              border: "none",
              background: "transparent",
              cursor: saving ? "not-allowed" : "pointer",
              opacity: saving ? 0.6 : 1,
            }}
            className="hover:bg-black/5 flex items-center justify-center"
          >
            <X className="h-5 w-5 text-black/70" />
          </button>
        </div>

        <div style={{ height: 1, background: "#E5E7EB" }} />

        <div style={{ padding: 16, display: "grid", gap: 12 }}>
          {isAuthenticated && (
            <label style={{ display: "flex", gap: 10, alignItems: "center", fontSize: 13 }}>
              <input
                type="checkbox"
                checked={prefsUserMode}
                onChange={(e) => onChangeUserMode(e.target.checked)}
              />
              Guardar en mi perfil (para próximas sesiones)
            </label>
          )}

          {showGuestFields && (
            <>
              <input
                placeholder="Profesión / Rol (ej: estudiante, turista, fotógrafo...)"
                value={prefs.jobTitle}
                onChange={(e) => onChangePrefs((p) => ({ ...p, jobTitle: e.target.value }))}
                style={{
                  height: 42,
                  borderRadius: 12,
                  border: "1px solid #E5E7EB",
                  padding: "0 12px",
                  fontSize: 13,
                }}
              />
              <input
                placeholder="Comidas favoritas (ej: ceviche, lomo saltado...)"
                value={prefs.favoriteFoods}
                onChange={(e) => onChangePrefs((p) => ({ ...p, favoriteFoods: e.target.value }))}
                style={{
                  height: 42,
                  borderRadius: 12,
                  border: "1px solid #E5E7EB",
                  padding: "0 12px",
                  fontSize: 13,
                }}
              />
              <input
                placeholder="Consideraciones médicas (opcional)"
                value={prefs.medicalConsiderations}
                onChange={(e) =>
                  onChangePrefs((p) => ({ ...p, medicalConsiderations: e.target.value }))
                }
                style={{
                  height: 42,
                  borderRadius: 12,
                  border: "1px solid #E5E7EB",
                  padding: "0 12px",
                  fontSize: 13,
                }}
              />
              <input
                placeholder="Dato curioso (opcional)"
                value={prefs.funFact}
                onChange={(e) => onChangePrefs((p) => ({ ...p, funFact: e.target.value }))}
                style={{
                  height: 42,
                  borderRadius: 12,
                  border: "1px solid #E5E7EB",
                  padding: "0 12px",
                  fontSize: 13,
                }}
              />
            </>
          )}

          <div style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 600, fontSize: 13 }}>Tono de voz</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {Object.values(VoiceToneEnum).map((tone) => (
                <label
                  key={tone}
                  style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}
                >
                  <input
                    type="checkbox"
                    checked={prefs.voiceTones.includes(tone)}
                    onChange={() =>
                      onChangePrefs((p) => ({
                        ...p,
                        voiceTones: toggleInArray(p.voiceTones, tone),
                      }))
                    }
                  />
                  {VOICE_TONE_LABELS[tone]}
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            <div style={{ fontWeight: 600, fontSize: 13 }}>Perspectiva</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {Object.values(ProfessionalViewEnum).map((pv) => (
                <label
                  key={pv}
                  style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13 }}
                >
                  <input
                    type="checkbox"
                    checked={prefs.perspectives.includes(pv)}
                    onChange={() =>
                      onChangePrefs((p) => ({
                        ...p,
                        perspectives: toggleInArray(p.perspectives, pv),
                      }))
                    }
                  />
                  {PERSPECTIVE_LABELS[pv]}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div style={{ height: 1, background: "#E5E7EB" }} />

        <div style={{ padding: 16, display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button
            type="button"
            onClick={() => !saving && onClose()}
            disabled={saving}
            style={{
              height: 40,
              padding: "0 14px",
              borderRadius: 12,
              border: "1px solid rgba(0,0,0,0.15)",
              background: "#fff",
              cursor: saving ? "not-allowed" : "pointer",
              opacity: saving ? 0.7 : 1,
            }}
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={saving || !canSave}
            style={{
              height: 40,
              padding: "0 14px",
              borderRadius: 12,
              border: "none",
              background: "#111",
              color: "#fff",
              cursor: saving ? "not-allowed" : "pointer",
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </div>
    </div>
  );
}
