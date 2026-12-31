"use client";

import type { Dispatch, SetStateAction } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, LogIn, SlidersHorizontal } from "lucide-react";
import { ProfessionalViewEnum, VoiceToneEnum } from "@/features/chatbot/constants/chat.enums";
import { toggleInArray } from "@/features/chatbot/lib/chat.mappers";
import type { ChatPreferencesForm } from "@/features/chatbot/types/chat.types";
import { useI18n } from "@/shared/i18n";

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
  onSignIn: () => void;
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
  onSignIn,
  onClose,
}: ChatPreferencesModalProps) {
  const { messages } = useI18n();
  const t = messages.chatbot.prefs;
  const toneLabels = t.voiceTones as Record<string, string>;
  const perspectiveLabels = t.perspectives as Record<string, string>;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="absolute inset-0 z-40 flex flex-col bg-white"
        >
          <div className="flex items-center gap-2.5 border-b border-neutral-200/80 px-4 py-3">
            <button
              type="button"
              onClick={() => !saving && onClose()}
              disabled={saving}
              aria-label={t.backAria}
              title={t.backAria}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-black/5 transition disabled:opacity-50 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 text-[#151415]" />
            </button>
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold text-[#151415] leading-tight truncate">
                {t.title}
              </p>
              <p className="text-[11px] text-neutral-500 leading-tight truncate">{t.subtitle}</p>
            </div>
          </div>

          {!isAuthenticated ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center px-6">
              <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FE6E3C]/10 text-[#FE6E3C]">
                <SlidersHorizontal className="h-6 w-6" />
              </div>
              <p className="text-[15px] font-bold text-[#151415]">{t.guestTitle}</p>
              <p className="mt-1.5 max-w-[290px] text-[12.5px] text-neutral-500 leading-relaxed">
                {t.guestSubtitle}
              </p>
              <button
                type="button"
                onClick={onSignIn}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[#FE6E3C] px-5 text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(254,110,60,0.3)] transition hover:opacity-95 cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                <span>{t.signInBtn}</span>
              </button>
            </div>
          ) : (
            <>
              <div className="chat-scrollbar flex-1 overflow-y-auto px-4 py-4 space-y-4">
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefsUserMode}
                  onClick={() => onChangeUserMode(!prefsUserMode)}
                  className="w-full flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-neutral-50/80 px-3.5 py-2.5 text-left transition hover:border-neutral-300 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold text-[#151415]">
                      {t.saveProfileTitle}
                    </p>
                    <p className="text-[11px] text-neutral-500">{t.saveProfileSubtitle}</p>
                  </div>
                  <span
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                      prefsUserMode ? "bg-[#FE6E3C]" : "bg-neutral-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        prefsUserMode ? "translate-x-[18px]" : "translate-x-[3px]"
                      }`}
                    />
                  </span>
                </button>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[11.5px] font-semibold text-neutral-700">
                      {t.jobTitleLabel}
                    </label>
                    <input
                      placeholder={t.jobTitlePlaceholder}
                      value={prefs.jobTitle}
                      onChange={(e) => onChangePrefs((p) => ({ ...p, jobTitle: e.target.value }))}
                      className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-[13px] text-[#151415] outline-none transition focus:border-[#FE6E3C]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11.5px] font-semibold text-neutral-700">
                      {t.favoriteFoodsLabel}
                    </label>
                    <input
                      placeholder={t.favoriteFoodsPlaceholder}
                      value={prefs.favoriteFoods}
                      onChange={(e) =>
                        onChangePrefs((p) => ({ ...p, favoriteFoods: e.target.value }))
                      }
                      className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-[13px] text-[#151415] outline-none transition focus:border-[#FE6E3C]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11.5px] font-semibold text-neutral-700">
                      {t.medicalLabel}{" "}
                      <span className="font-normal text-neutral-400">{t.optional}</span>
                    </label>
                    <input
                      placeholder={t.medicalPlaceholder}
                      value={prefs.medicalConsiderations}
                      onChange={(e) =>
                        onChangePrefs((p) => ({ ...p, medicalConsiderations: e.target.value }))
                      }
                      className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-[13px] text-[#151415] outline-none transition focus:border-[#FE6E3C]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11.5px] font-semibold text-neutral-700">
                      {t.funFactLabel}{" "}
                      <span className="font-normal text-neutral-400">{t.optional}</span>
                    </label>
                    <input
                      placeholder={t.funFactPlaceholder}
                      value={prefs.funFact}
                      onChange={(e) => onChangePrefs((p) => ({ ...p, funFact: e.target.value }))}
                      className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-[13px] text-[#151415] outline-none transition focus:border-[#FE6E3C]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[12px] font-semibold text-[#151415]">{t.voiceToneLabel}</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(VoiceToneEnum).map((tone) => {
                      const selected = prefs.voiceTones.includes(tone);
                      return (
                        <button
                          key={tone}
                          type="button"
                          onClick={() =>
                            onChangePrefs((p) => ({
                              ...p,
                              voiceTones: toggleInArray(p.voiceTones, tone),
                            }))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition cursor-pointer ${
                            selected
                              ? "border-[#FE6E3C] bg-[#FE6E3C] text-white shadow-xs"
                              : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-[#FE6E3C]/50 hover:text-[#151415]"
                          }`}
                        >
                          {selected && <Check className="h-3 w-3 shrink-0" />}
                          <span>{toneLabels[tone] ?? tone}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pb-1">
                  <p className="text-[12px] font-semibold text-[#151415]">{t.perspectiveLabel}</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.values(ProfessionalViewEnum).map((pv) => {
                      const selected = prefs.perspectives.includes(pv);
                      return (
                        <button
                          key={pv}
                          type="button"
                          onClick={() =>
                            onChangePrefs((p) => ({
                              ...p,
                              perspectives: toggleInArray(p.perspectives, pv),
                            }))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition cursor-pointer ${
                            selected
                              ? "border-[#FE6E3C] bg-[#FE6E3C] text-white shadow-xs"
                              : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-[#FE6E3C]/50 hover:text-[#151415]"
                          }`}
                        >
                          {selected && <Check className="h-3 w-3 shrink-0" />}
                          <span>{perspectiveLabels[pv] ?? pv}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-neutral-200/80 bg-white px-4 py-3">
                <button
                  type="button"
                  onClick={() => !saving && onClose()}
                  disabled={saving}
                  className="h-9 rounded-full border border-neutral-200 bg-white px-4 text-[12.5px] font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-60 cursor-pointer"
                >
                  {t.cancel}
                </button>

                <button
                  type="button"
                  onClick={onSave}
                  disabled={saving || !canSave}
                  className="h-9 rounded-full bg-[#FE6E3C] px-5 text-[12.5px] font-semibold text-white shadow-[0_6px_16px_rgba(254,110,60,0.3)] transition hover:opacity-95 disabled:opacity-60 cursor-pointer"
                >
                  {saving ? t.saving : t.saveChanges}
                </button>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
