"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/features/auth";
import { useCredits } from "@/features/credits";
import { getErrorMessage } from "@/shared/lib/errors";
import { getOrCreateDeviceId } from "@/shared/lib/storage";
import {
  chatMemorySync,
  getChatMessages,
  getOrCreateChat,
  newChat,
  requestRecommendation,
  sendAudioMessage,
  sendChatMessage,
  sendChatMessageMultipart,
} from "@/features/chatbot/api/chat.api";
import {
  ACTION_LABELS,
  DEFAULT_CHAT_ACTIONS,
  WELCOME_MESSAGE,
} from "@/features/chatbot/constants/chat.actions";
import { ProfessionalViewEnum, VoiceToneEnum } from "@/features/chatbot/constants/chat.enums";
import { safeUuid, toUiMsg } from "@/features/chatbot/lib/chat.mappers";
import type {
  ChatPreferencesForm,
  PendingChatImage,
  UiChatMessage,
} from "@/features/chatbot/types/chat.types";
import { type AudioRecordResult, useAudioRecorder } from "./useAudioRecorder";
import { useSpeechSynthesis } from "./useSpeechSynthesis";

export type VoicePhase = "idle" | "listening" | "transcribing" | "thinking" | "speaking";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_PENDING_IMAGES = 5;

const INITIAL_PREFS: ChatPreferencesForm = {
  jobTitle: "",
  favoriteFoods: "",
  medicalConsiderations: "",
  funFact: "",
  perspectives: [],
  voiceTones: [],
};

export function useChatbot(
  open: boolean,
  pendingPrompt?: string | null,
  onPromptConsumed?: () => void
) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { applyRemainingCredits, refreshCredits, plan } = useCredits();
  const deviceId = useMemo(() => getOrCreateDeviceId(), []);
  const { recording, audioLevel, speechDetected, start, stop, cancel } = useAudioRecorder();
  const {
    supported: speechSupported,
    speaking,
    speakingMessageId,
    speak,
    stop: stopSpeech,
  } = useSpeechSynthesis();

  const [chatId, setChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [pendingImages, setPendingImages] = useState<PendingChatImage[]>([]);
  const [initializing, setInitializing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState<string | null>(null);
  const [messages, setMessages] = useState<UiChatMessage[]>([WELCOME_MESSAGE]);

  const [voiceModeActive, setVoiceModeActive] = useState(false);
  const [voicePhase, setVoicePhase] = useState<VoicePhase>("idle");
  const [voiceAutoSpeak, setVoiceAutoSpeak] = useState(true);

  const chatIdRef = useRef<string | null>(null);
  const voiceModeActiveRef = useRef(false);
  const voiceAutoSpeakRef = useRef(true);
  const voiceSessionRef = useRef(0);
  const pendingImagesRef = useRef<PendingChatImage[]>([]);
  const sentPreviewUrlsRef = useRef<string[]>([]);
  const startListeningRef = useRef<((sessionId: number) => Promise<void>) | null>(null);

  useEffect(() => {
    chatIdRef.current = chatId;
  }, [chatId]);

  useEffect(() => {
    voiceModeActiveRef.current = voiceModeActive;
  }, [voiceModeActive]);

  useEffect(() => {
    voiceAutoSpeakRef.current = voiceAutoSpeak;
  }, [voiceAutoSpeak]);

  useEffect(() => {
    pendingImagesRef.current = pendingImages;
  }, [pendingImages]);

  useEffect(() => {
    const sentUrls = sentPreviewUrlsRef.current;
    return () => {
      pendingImagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      sentUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const [prefsOpen, setPrefsOpen] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsUserMode, setPrefsUserMode] = useState(false);
  const [prefs, setPrefs] = useState<ChatPreferencesForm>(INITIAL_PREFS);

  const appendSystemMessage = useCallback((text: string) => {
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last?.role === "system" && last.text === text) return prev;
      return [...prev, { id: safeUuid(), role: "system", text }];
    });
  }, []);

  const stopVoiceMode = useCallback(() => {
    voiceSessionRef.current += 1;
    voiceModeActiveRef.current = false;
    setVoiceModeActive(false);
    setVoicePhase("idle");
    cancel();
    stopSpeech();
  }, [cancel, stopSpeech]);

  useEffect(() => {
    if (!open) {
      stopVoiceMode();
    }
  }, [open, stopVoiceMode]);

  useEffect(() => {
    if (!open) return;
    let active = true;

    (async () => {
      try {
        setInitializing(true);
        setLoading(true);
        const chat = await getOrCreateChat(deviceId);
        if (!active) return;

        setChatId(chat._id);
        setPrefsUserMode(Boolean(chat.user));
        setPrefs({
          jobTitle: chat.jobTitle ?? "",
          favoriteFoods: chat.favoriteFoods ?? "",
          medicalConsiderations: chat.medicalConsiderations ?? "",
          funFact: chat.funFact ?? "",
          perspectives: Array.isArray(chat.perspectives)
            ? (chat.perspectives as ProfessionalViewEnum[])
            : [],
          voiceTones: Array.isArray(chat.voiceTones)
            ? (chat.voiceTones as VoiceToneEnum[])
            : [],
        });

        const history = await getChatMessages(chat._id, 1, 50);
        if (!active) return;

        const mapped = history.items.map(toUiMsg);
        setMessages(
          mapped.length ? mapped : [{ ...WELCOME_MESSAGE, actions: DEFAULT_CHAT_ACTIONS }]
        );
      } catch (e: unknown) {
        if (active) {
          appendSystemMessage(getErrorMessage(e, "Error al iniciar el chat."));
        }
      } finally {
        if (active) {
          setInitializing(false);
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [open, deviceId, appendSystemMessage]);

  const markMessageTyped = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === id && msg.animateTyping ? { ...msg, animateTyping: false } : msg))
    );
  }, []);

  const syncCreditsFromResponse = useCallback(
    (resp?: { remainingCredits?: number; creditsCharged?: number }) => {
      if (!isAuthenticated) return;
      if (typeof resp?.remainingCredits === "number") {
        applyRemainingCredits(resp.remainingCredits, resp.creditsCharged);
      } else {
        void refreshCredits();
      }
    },
    [isAuthenticated, applyRemainingCredits, refreshCredits]
  );

  const sendPrompt = useCallback(
    async (rawText: string) => {
      const value = rawText.trim();
      if (!value || loading || !chatId) return;

      setMessages((prev) => [...prev, { id: safeUuid(), role: "user", text: value }]);

      try {
        setLoading(true);
        setLoadingStatus("Escribiendo respuesta...");
        const resp = await sendChatMessage(chatId, deviceId, value);
        const uiMsg = toUiMsg(resp);
        setMessages((prev) => [
          ...prev,
          uiMsg.role === "model" ? { ...uiMsg, animateTyping: true } : uiMsg,
        ]);
        syncCreditsFromResponse(resp);
      } catch (e: unknown) {
        appendSystemMessage(getErrorMessage(e, "No se pudo enviar el mensaje."));
      } finally {
        setLoading(false);
        setLoadingStatus(null);
      }
    },
    [chatId, deviceId, loading, appendSystemMessage, syncCreditsFromResponse]
  );

  const removePendingImage = useCallback((id: string) => {
    setPendingImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((img) => img.id !== id);
    });
  }, []);

  const clearPendingImages = useCallback(() => {
    setPendingImages((prev) => {
      prev.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      return [];
    });
  }, []);

  const sendText = useCallback(async () => {
    const value = input.trim();
    const imagesToSend = pendingImages;
    if ((!value && imagesToSend.length === 0) || loading || !chatId) return;

    if (imagesToSend.length > 0) {
      if (!isAuthenticated) {
        appendSystemMessage("Inicia sesión para enviar imágenes.");
        return;
      }

      setInput("");
      setPendingImages([]);
      const previewUrls = imagesToSend.map((img) => img.previewUrl);
      sentPreviewUrlsRef.current.push(...previewUrls);

      const fallbackText =
        imagesToSend.length > 1 ? `${imagesToSend.length} imágenes enviadas` : "Imagen enviada";

      setMessages((prev) => [
        ...prev,
        {
          id: safeUuid(),
          role: "user",
          text: value || fallbackText,
          imageUrl: previewUrls[0],
          imageUrls: previewUrls,
        },
      ]);

      try {
        setLoading(true);
        setLoadingStatus(
          imagesToSend.length > 1 ? "Analizando tus imágenes..." : "Analizando tu imagen..."
        );
        const resp = await sendChatMessageMultipart(
          chatId,
          deviceId,
          value || undefined,
          imagesToSend.map((img) => img.file)
        );
        const uiMsg = toUiMsg(resp);
        setMessages((prev) => [
          ...prev,
          uiMsg.role === "model" ? { ...uiMsg, animateTyping: true } : uiMsg,
        ]);
        syncCreditsFromResponse(resp);
      } catch (e: unknown) {
        appendSystemMessage(getErrorMessage(e, "No se pudo enviar la imagen."));
      } finally {
        setLoading(false);
        setLoadingStatus(null);
      }
      return;
    }

    setInput("");
    await sendPrompt(value);
  }, [
    chatId,
    deviceId,
    input,
    isAuthenticated,
    loading,
    pendingImages,
    sendPrompt,
    appendSystemMessage,
    syncCreditsFromResponse,
  ]);

  useEffect(() => {
    if (!open || !chatId || initializing || loading) return;
    if (!pendingPrompt || !pendingPrompt.trim()) return;

    const nextPrompt = pendingPrompt.trim();
    onPromptConsumed?.();
    void sendPrompt(nextPrompt);
  }, [open, chatId, initializing, loading, pendingPrompt, onPromptConsumed, sendPrompt]);

  const sendAction = useCallback(
    async (action: string) => {
      if (action === "UPDATE_PREFERENCES") {
        setPrefsOpen(true);
        return;
      }

      if (action === "SIGN_IN") {
        router.push("/auth/login");
        return;
      }

      if (action === "VIEW_PLANS") {
        const el = document.querySelector("#planes");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        } else {
          router.push("/#planes");
        }
        return;
      }

      if (!chatId || loading) return;

      const human = ACTION_LABELS[action] ?? action;
      setMessages((prev) => [...prev, { id: safeUuid(), role: "user", text: human }]);

      try {
        setLoading(true);
        setLoadingStatus("Buscando recomendaciones...");
        const resp = await requestRecommendation(chatId, deviceId, action);
        const uiMsg = toUiMsg(resp);
        setMessages((prev) => [
          ...prev,
          uiMsg.role === "model" ? { ...uiMsg, animateTyping: true } : uiMsg,
        ]);
        syncCreditsFromResponse(resp);
      } catch (e: unknown) {
        appendSystemMessage(getErrorMessage(e, "No se pudo generar la recomendación."));
      } finally {
        setLoading(false);
        setLoadingStatus(null);
      }
    },
    [chatId, deviceId, loading, appendSystemMessage, router, syncCreditsFromResponse]
  );

  const handleNewChat = useCallback(async () => {
    if (loading) return;
    stopVoiceMode();

    try {
      setLoading(true);
      const newChatId = await newChat(deviceId);
      setChatId(newChatId);
      setInput("");
      clearPendingImages();
      sentPreviewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      sentPreviewUrlsRef.current.length = 0;
      setMessages([{ ...WELCOME_MESSAGE, actions: DEFAULT_CHAT_ACTIONS }]);
    } catch (e: unknown) {
      appendSystemMessage(getErrorMessage(e, "No se pudo crear un nuevo chat."));
    } finally {
      setLoading(false);
    }
  }, [deviceId, loading, stopVoiceMode, clearPendingImages, appendSystemMessage]);

  const appendPlanUpgradeNotice = useCallback((text: string) => {
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last?.text === text) return prev;
      return [...prev, { id: safeUuid(), role: "model", text, actions: ["VIEW_PLANS"] }];
    });
  }, []);

  const validateImagePick = useCallback((): boolean => {
    if (loading) return false;

    if (!isAuthenticated) {
      appendSystemMessage("Para enviar imágenes debes iniciar sesión.");
      return false;
    }

    if (!plan.canUseImages) {
      appendPlanUpgradeNotice(
        `Tu ${plan.planLabel} no incluye análisis de imágenes. Mejora al Plan Mensual para enviar fotos y analizarlas con ExplorIA.`
      );
      return false;
    }

    if (!chatId) {
      appendSystemMessage("Aún no se inició el chat.");
      return false;
    }

    return true;
  }, [chatId, isAuthenticated, loading, plan.canUseImages, plan.planLabel, appendSystemMessage, appendPlanUpgradeNotice]);

  const handleSelectImages = useCallback(
    (incomingFiles: File[]): boolean => {
      if (!chatId || loading || incomingFiles.length === 0) return false;

      if (!isAuthenticated) {
        appendSystemMessage("Inicia sesión para enviar imágenes.");
        return false;
      }

      if (!plan.canUseImages) {
        appendPlanUpgradeNotice(
          `Tu ${plan.planLabel} no incluye análisis de imágenes. Mejora al Plan Mensual para enviar fotos.`
        );
        return false;
      }

      const currentCount = pendingImagesRef.current.length;
      const availableSlots = MAX_PENDING_IMAGES - currentCount;

      if (availableSlots <= 0) {
        appendSystemMessage(`Puedes adjuntar hasta ${MAX_PENDING_IMAGES} imágenes por mensaje.`);
        return false;
      }

      const validFiles: File[] = [];
      let hadInvalidType = false;
      let hadOversized = false;

      for (const file of incomingFiles) {
        if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
          hadInvalidType = true;
          continue;
        }
        if (file.size > MAX_IMAGE_BYTES) {
          hadOversized = true;
          continue;
        }
        validFiles.push(file);
      }

      if (hadInvalidType) {
        appendSystemMessage("Formato no soportado. Usa imágenes JPG, PNG o WEBP.");
      }
      if (hadOversized) {
        appendSystemMessage("Alguna imagen supera el tamaño máximo permitido de 5 MB.");
      }

      if (validFiles.length === 0) return false;

      const accepted = validFiles.slice(0, availableSlots);
      if (validFiles.length > availableSlots) {
        appendSystemMessage(
          `Solo puedes adjuntar hasta ${MAX_PENDING_IMAGES} imágenes por mensaje.`
        );
      }

      const nextEntries: PendingChatImage[] = accepted.map((file) => ({
        id: safeUuid(),
        file,
        previewUrl: URL.createObjectURL(file),
      }));

      setPendingImages((prev) => [...prev, ...nextEntries]);
      return true;
    },
    [chatId, isAuthenticated, loading, plan.canUseImages, plan.planLabel, appendSystemMessage, appendPlanUpgradeNotice]
  );

  const processRecordedAudio = useCallback(
    async (result: AudioRecordResult, sessionId: number, forceSend = false) => {
      if (sessionId !== voiceSessionRef.current) return;

      const currentChatId = chatIdRef.current;
      if (!currentChatId) {
        stopVoiceMode();
        return;
      }

      if (!result.blob || result.blob.size === 0 || (!result.hadSpeech && !forceSend)) {
        appendSystemMessage("No se detectó voz. Pulsa el micrófono cuando quieras hablar.");
        stopVoiceMode();
        return;
      }

      try {
        setLoading(true);
        setVoicePhase("transcribing");
        setLoadingStatus("Transcribiendo tu voz...");

        const ext = result.blob.type.includes("ogg") ? "ogg" : "webm";
        const file = new File([result.blob], `audio_${Date.now()}.${ext}`, {
          type: result.blob.type || "audio/webm",
        });

        const audioResp = await sendAudioMessage(file);
        syncCreditsFromResponse(audioResp);

        if (sessionId !== voiceSessionRef.current) return;

        const text = (audioResp.transcript || "").trim();
        if (!text) {
          appendSystemMessage("No se detectó voz clara. Intenta hablar un poco más cerca.");
          setLoading(false);
          setLoadingStatus(null);
          if (voiceModeActiveRef.current && sessionId === voiceSessionRef.current) {
            await startListeningRef.current?.(sessionId);
          }
          return;
        }

        setMessages((prev) => [...prev, { id: safeUuid(), role: "user", text }]);
        setVoicePhase("thinking");
        setLoadingStatus("ExplorIA está pensando...");

        const resp = await sendChatMessage(currentChatId, deviceId, text);
        const uiMsg = toUiMsg(resp);
        setMessages((prev) => [
          ...prev,
          uiMsg.role === "model" ? { ...uiMsg, animateTyping: true } : uiMsg,
        ]);
        syncCreditsFromResponse(resp);

        setLoading(false);
        setLoadingStatus(null);

        if (!voiceModeActiveRef.current || sessionId !== voiceSessionRef.current) {
          setVoicePhase("idle");
          return;
        }

        if (voiceAutoSpeakRef.current && speechSupported && uiMsg.text.trim()) {
          setVoicePhase("speaking");
          speak(uiMsg.text, uiMsg.id, () => {
            if (voiceModeActiveRef.current && sessionId === voiceSessionRef.current) {
              void startListeningRef.current?.(sessionId);
            } else {
              setVoicePhase("idle");
            }
          });
        } else {
          await startListeningRef.current?.(sessionId);
        }
      } catch (e: unknown) {
        setLoading(false);
        setLoadingStatus(null);
        appendSystemMessage(getErrorMessage(e, "No se pudo procesar tu audio."));
        stopVoiceMode();
      }
    },
    [
      deviceId,
      speechSupported,
      speak,
      appendSystemMessage,
      syncCreditsFromResponse,
      stopVoiceMode,
    ]
  );

  const startListening = useCallback(
    async (sessionId: number) => {
      if (!voiceModeActiveRef.current || sessionId !== voiceSessionRef.current) return;

      try {
        setVoicePhase("listening");
        await start({
          autoStopOnSilence: true,
          silenceMs: 1500,
          maxDurationMs: 45_000,
          onAutoStop: (result) => {
            void processRecordedAudio(result, sessionId, false);
          },
        });
      } catch {
        appendSystemMessage(
          "No se pudo acceder al micrófono. Verifica los permisos del navegador."
        );
        stopVoiceMode();
      }
    },
    [start, processRecordedAudio, appendSystemMessage, stopVoiceMode]
  );

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  const handleMic = useCallback(async () => {
    if (voiceModeActiveRef.current) {
      stopVoiceMode();
      return;
    }

    if (loading) return;

    if (!isAuthenticated) {
      appendSystemMessage("Inicia sesión para usar el modo de voz.");
      return;
    }

    if (!plan.canUseVoice) {
      appendPlanUpgradeNotice(
        `Tu ${plan.planLabel} solo incluye consultas por texto. Mejora al Plan Semanal o Mensual para activar el modo de voz conversacional.`
      );
      return;
    }

    if (!chatId) {
      appendSystemMessage("Aún no se inició el chat.");
      return;
    }

    stopSpeech();
    voiceSessionRef.current += 1;
    const sessionId = voiceSessionRef.current;
    voiceModeActiveRef.current = true;
    setVoiceModeActive(true);
    await startListening(sessionId);
  }, [
    chatId,
    isAuthenticated,
    loading,
    plan.canUseVoice,
    plan.planLabel,
    stopVoiceMode,
    stopSpeech,
    startListening,
    appendSystemMessage,
    appendPlanUpgradeNotice,
  ]);

  const handleSendVoiceNow = useCallback(async () => {
    if (!voiceModeActiveRef.current || !recording) return;
    const sessionId = voiceSessionRef.current;
    const result = await stop();
    if (result) {
      await processRecordedAudio(result, sessionId, true);
    }
  }, [recording, stop, processRecordedAudio]);

  const handleInterruptAndSpeak = useCallback(async () => {
    if (!voiceModeActiveRef.current) return;
    stopSpeech();
    voiceSessionRef.current += 1;
    const sessionId = voiceSessionRef.current;
    await startListening(sessionId);
  }, [stopSpeech, startListening]);

  const handleToggleAutoSpeak = useCallback(() => {
    setVoiceAutoSpeak((prev) => {
      const next = !prev;
      voiceAutoSpeakRef.current = next;
      if (!next && speaking) {
        stopSpeech();
        if (voiceModeActiveRef.current) {
          voiceSessionRef.current += 1;
          void startListeningRef.current?.(voiceSessionRef.current);
        }
      }
      return next;
    });
  }, [speaking, stopSpeech]);

  const handleToggleSpeakMessage = useCallback(
    (messageId: string, text: string) => {
      if (!speechSupported) return;
      if (speakingMessageId === messageId) {
        stopSpeech();
        return;
      }

      if (voiceModeActiveRef.current) {
        stopVoiceMode();
      }
      speak(text, messageId);
    },
    [speechSupported, speakingMessageId, stopSpeech, stopVoiceMode, speak]
  );

  const handleCancelRecording = useCallback(() => {
    stopVoiceMode();
  }, [stopVoiceMode]);

  const handleSavePreferences = useCallback(async () => {
    if (!chatId || savingPrefs) return;

    try {
      setSavingPrefs(true);
      const saveInProfile = isAuthenticated && prefsUserMode;

      await chatMemorySync({
        chatId,
        deviceId,
        user: saveInProfile,
        funFact: prefs.funFact.trim(),
        jobTitle: prefs.jobTitle.trim(),
        favoriteFoods: prefs.favoriteFoods.trim(),
        medicalConsiderations: prefs.medicalConsiderations.trim(),
        perspectives: prefs.perspectives,
        voiceTones: prefs.voiceTones,
      });

      setPrefsOpen(false);
      appendSystemMessage("Preferencias guardadas correctamente.");
    } catch (e: unknown) {
      appendSystemMessage(getErrorMessage(e, "No se pudo guardar preferencias."));
    } finally {
      setSavingPrefs(false);
    }
  }, [chatId, deviceId, isAuthenticated, prefs, prefsUserMode, savingPrefs, appendSystemMessage]);

  const canSendText =
    (Boolean(input.trim()) || pendingImages.length > 0) &&
    !loading &&
    !voiceModeActive &&
    Boolean(chatId);

  return {
    chatId,
    input,
    setInput,
    pendingImages,
    initializing,
    loading,
    loadingStatus,
    messages,
    recording,
    audioLevel,
    speechDetected,
    voiceModeActive,
    voicePhase,
    voiceAutoSpeak,
    speechSupported,
    speaking,
    speakingMessageId,
    canSendText,
    isAuthenticated,
    prefsOpen,
    setPrefsOpen,
    savingPrefs,
    prefsUserMode,
    setPrefsUserMode,
    prefs,
    setPrefs,
    sendText,
    sendAction,
    handleNewChat,
    validateImagePick,
    handleSelectImages,
    removePendingImage,
    clearPendingImages,
    handleMic,
    handleSendVoiceNow,
    handleInterruptAndSpeak,
    handleToggleAutoSpeak,
    handleToggleSpeakMessage,
    handleCancelRecording,
    handleSavePreferences,
    markMessageTyped,
  };
}
