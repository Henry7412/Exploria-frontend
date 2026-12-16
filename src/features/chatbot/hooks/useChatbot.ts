"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/features/auth";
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
import { safeUuid, toUiMsg } from "@/features/chatbot/lib/chat.mappers";
import type {
  ChatPreferencesForm,
  PendingChatImage,
  UiChatMessage,
} from "@/features/chatbot/types/chat.types";
import { useAudioRecorder } from "./useAudioRecorder";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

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
  const deviceId = useMemo(() => getOrCreateDeviceId(), []);
  const { recording, start, stop, cancel } = useAudioRecorder();

  const [chatId, setChatId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [pendingImage, setPendingImage] = useState<PendingChatImage | null>(null);
  const [initializing, setInitializing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<UiChatMessage[]>([WELCOME_MESSAGE]);

  const pendingImageRef = useRef<PendingChatImage | null>(null);
  const sentPreviewUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    pendingImageRef.current = pendingImage;
  }, [pendingImage]);

  useEffect(() => {
    const sentUrls = sentPreviewUrlsRef.current;
    return () => {
      if (pendingImageRef.current) {
        URL.revokeObjectURL(pendingImageRef.current.previewUrl);
      }
      sentUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const [prefsOpen, setPrefsOpen] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsUserMode, setPrefsUserMode] = useState(false);
  const [prefs, setPrefs] = useState<ChatPreferencesForm>(INITIAL_PREFS);

  const appendSystemMessage = useCallback((text: string) => {
    setMessages((prev) => [...prev, { id: safeUuid(), role: "system", text }]);
  }, []);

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

  const sendPrompt = useCallback(
    async (rawText: string) => {
      const value = rawText.trim();
      if (!value || loading || !chatId) return;

      setMessages((prev) => [...prev, { id: safeUuid(), role: "user", text: value }]);

      try {
        setLoading(true);
        const resp = await sendChatMessage(chatId, deviceId, value);
        setMessages((prev) => [...prev, toUiMsg(resp)]);
      } catch (e: unknown) {
        appendSystemMessage(getErrorMessage(e, "No se pudo enviar el mensaje."));
      } finally {
        setLoading(false);
      }
    },
    [chatId, deviceId, loading, appendSystemMessage]
  );

  const clearPendingImage = useCallback(() => {
    setPendingImage((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
  }, []);

  const sendText = useCallback(async () => {
    const value = input.trim();
    const imageToSend = pendingImage;
    if ((!value && !imageToSend) || loading || !chatId) return;

    if (imageToSend) {
      if (!isAuthenticated) {
        appendSystemMessage("🔒 Inicia sesión para enviar imágenes.");
        return;
      }

      setInput("");
      setPendingImage(null);
      sentPreviewUrlsRef.current.push(imageToSend.previewUrl);

      setMessages((prev) => [
        ...prev,
        {
          id: safeUuid(),
          role: "user",
          text: value || "📷 Imagen enviada",
          imageUrl: imageToSend.previewUrl,
        },
      ]);

      try {
        setLoading(true);
        const resp = await sendChatMessageMultipart(
          chatId,
          deviceId,
          value || undefined,
          imageToSend.file
        );
        setMessages((prev) => [...prev, toUiMsg(resp)]);
      } catch (e: unknown) {
        appendSystemMessage(getErrorMessage(e, "No se pudo enviar la imagen."));
      } finally {
        setLoading(false);
      }
      return;
    }

    setInput("");
    await sendPrompt(value);
  }, [chatId, deviceId, input, isAuthenticated, loading, pendingImage, sendPrompt, appendSystemMessage]);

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

      if (!chatId || loading) return;

      const human = ACTION_LABELS[action] ?? action;
      setMessages((prev) => [...prev, { id: safeUuid(), role: "user", text: human }]);

      try {
        setLoading(true);
        const resp = await requestRecommendation(chatId, deviceId, action);
        setMessages((prev) => [...prev, toUiMsg(resp)]);
      } catch (e: unknown) {
        appendSystemMessage(getErrorMessage(e, "No se pudo generar la recomendación."));
      } finally {
        setLoading(false);
      }
    },
    [chatId, deviceId, loading, appendSystemMessage, router]
  );

  const handleNewChat = useCallback(async () => {
    if (loading) return;
    if (recording) cancel();

    try {
      setLoading(true);
      const newChatId = await newChat(deviceId);
      setChatId(newChatId);
      setInput("");
      clearPendingImage();
      sentPreviewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      sentPreviewUrlsRef.current.length = 0;
      setMessages([{ ...WELCOME_MESSAGE, actions: DEFAULT_CHAT_ACTIONS }]);
    } catch (e: unknown) {
      appendSystemMessage(getErrorMessage(e, "No se pudo crear un nuevo chat."));
    } finally {
      setLoading(false);
    }
  }, [deviceId, loading, recording, cancel, clearPendingImage, appendSystemMessage]);

  const validateImagePick = useCallback((): boolean => {
    if (loading) return false;

    if (!isAuthenticated) {
      appendSystemMessage("🔒 Para enviar imágenes debes iniciar sesión.");
      return false;
    }

    if (!chatId) {
      appendSystemMessage("Aún no se inició el chat.");
      return false;
    }

    return true;
  }, [chatId, isAuthenticated, loading, appendSystemMessage]);

  const handleSelectImage = useCallback(
    (file: File): boolean => {
      if (!chatId || loading) return false;

      if (!isAuthenticated) {
        appendSystemMessage("🔒 Inicia sesión para enviar imágenes.");
        return false;
      }

      if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
        appendSystemMessage("Formato no soportado. Usa imágenes JPG, PNG o WEBP.");
        return false;
      }

      if (file.size > MAX_IMAGE_BYTES) {
        appendSystemMessage("La imagen supera el tamaño máximo permitido de 5 MB.");
        return false;
      }

      const previewUrl = URL.createObjectURL(file);
      setPendingImage((prev) => {
        if (prev) URL.revokeObjectURL(prev.previewUrl);
        return { file, previewUrl };
      });
      return true;
    },
    [chatId, isAuthenticated, loading, appendSystemMessage]
  );

  const handleMic = useCallback(async () => {
    if (loading) return;

    if (!isAuthenticated) {
      appendSystemMessage("🔒 Inicia sesión para usar el micrófono.");
      return;
    }

    if (!chatId) {
      appendSystemMessage("Aún no se inició el chat.");
      return;
    }

    try {
      if (recording) {
        setLoading(true);

        const blob = await stop();
        if (!blob || blob.size === 0) return;

        const file = new File([blob], `audio_${Date.now()}.webm`, {
          type: blob.type || "audio/webm",
        });

        appendSystemMessage("🎤 Procesando audio...");

        const { transcript } = await sendAudioMessage(file);
        const text = (transcript || "").trim();

        if (!text) {
          appendSystemMessage("No se detectó voz en el audio.");
          return;
        }

        setMessages((prev) => [...prev, { id: safeUuid(), role: "user", text }]);

        const resp = await sendChatMessage(chatId, deviceId, text);
        setMessages((prev) => [...prev, toUiMsg(resp)]);
        return;
      }

      await start();
      appendSystemMessage("🎙️ Grabando... pulsa el micrófono otra vez para enviar.");
    } catch (e: unknown) {
      appendSystemMessage(getErrorMessage(e, "No se pudo usar el micrófono."));
    } finally {
      setLoading(false);
    }
  }, [chatId, deviceId, isAuthenticated, loading, recording, start, stop, appendSystemMessage]);

  const handleSavePreferences = useCallback(async () => {
    if (!chatId || savingPrefs) return;

    try {
      setSavingPrefs(true);
      const saveInProfile = isAuthenticated && prefsUserMode;

      await chatMemorySync({
        chatId,
        deviceId,
        user: saveInProfile,
        funFact: saveInProfile ? undefined : prefs.funFact || undefined,
        jobTitle: saveInProfile ? undefined : prefs.jobTitle || undefined,
        favoriteFoods: saveInProfile ? undefined : prefs.favoriteFoods || undefined,
        medicalConsiderations: saveInProfile ? undefined : prefs.medicalConsiderations || undefined,
        perspectives: prefs.perspectives,
        voiceTones: prefs.voiceTones,
      });

      setPrefsOpen(false);
      appendSystemMessage("✅ Preferencias guardadas.");
    } catch (e: unknown) {
      appendSystemMessage(getErrorMessage(e, "No se pudo guardar preferencias."));
    } finally {
      setSavingPrefs(false);
    }
  }, [chatId, deviceId, isAuthenticated, prefs, prefsUserMode, savingPrefs, appendSystemMessage]);

  const canSendText = (Boolean(input.trim()) || Boolean(pendingImage)) && !loading && Boolean(chatId);

  return {
    chatId,
    input,
    setInput,
    pendingImage,
    initializing,
    loading,
    messages,
    recording,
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
    handleSelectImage,
    clearPendingImage,
    handleMic,
    handleSavePreferences,
  };
}
