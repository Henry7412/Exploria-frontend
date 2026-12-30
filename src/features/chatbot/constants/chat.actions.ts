import type { UiChatMessage } from "@/features/chatbot/types/chat.types";

export const DEFAULT_CHAT_ACTIONS: string[] = [
  "DESTINY_FIND_BEST_VIEWS",
  "DESTINY_DISCOVER_BEST_PLACES",
  "ACTIVITY_DISCOVER_FUN_EXPERIENCES",
  "EVENT_CALENDAR_UPCOMING_MAIN",
  "BUSINESS_BEST_PLACES_TO_EAT",
  "BUSINESS_TYPICAL_DISHES_TO_TRY",
];

export const ACTION_LABELS: Record<string, string> = {
  DESTINY_FIND_BEST_VIEWS: "Lugares con las mejores vistas",
  DESTINY_DISCOVER_BEST_PLACES: "Mejores lugares para conocer",
  DESTINY_RECOMMEND_FIRST_TIME_VISITS: "Para tu primera visita",
  ACTIVITY_DISCOVER_FUN_EXPERIENCES: "Actividades divertidas",
  ACTIVITY_FAMILY_FRIENDLY_OPTIONS: "Planes en familia",
  ACTIVITY_ADVENTURE_FOR_TRAVELERS: "Aventura para viajeros",
  FESTIVITY_MAIN_TRADITIONAL_CELEBRATIONS: "Celebraciones tradicionales",
  FESTIVITY_MUSIC_DANCE_TRADITIONS: "Música y danzas típicas",
  FESTIVITY_RELIGIOUS_FAITH_FESTIVALS: "Festividades religiosas",
  EVENT_CALENDAR_UPCOMING_MAIN: "Próximos eventos",
  EVENT_CULTURAL_FOR_VISITORS: "Eventos culturales",
  EVENT_FAIRS_LOCAL_PRODUCTS: "Ferias y productos locales",
  BUSINESS_COFFEE_SHOPS_WITH_VIEW: "Cafés con buena vista",
  BUSINESS_BEST_PLACES_TO_EAT: "Dónde comer bien",
  BUSINESS_TYPICAL_DISHES_TO_TRY: "Platos típicos que debes probar",
  UPDATE_PREFERENCES: "Actualizar preferencias",
  SIGN_IN: "Iniciar sesión",
  VIEW_PLANS: "Ver planes",
  IDEATION: "Explorar ideas",
};

export const SYSTEM_MESSAGE_LABELS: Record<string, string> = {
  FREE_QUESTIONS_EXCEEDED:
    "Has agotado tus preguntas gratuitas. Actualiza tu plan o compra créditos para continuar usando el chatbot.",
  USER_NOT_REGISTERED:
    "No tienes una cuenta activa. Por favor, regístrate para usar el chatbot.",
  CREDITS_SOLD_OUT:
    "No tienes créditos suficientes. Compra créditos o renueva tu suscripción para continuar usando el chatbot.",
  MESSAGE_BLOCKED_FOR_TOXICITY: "Mensaje bloqueado por contenido inapropiado.",
  MESSAGE_TOO_LONG: "Mensaje demasiado largo. Usa menos de 1000 caracteres.",
  NO_INFORMATION_AVAILABLE:
    "Lo sentimos, no tenemos información disponible para este tipo de contenido en este momento.",
  NO_RECOMMENDATIONS_FOUND:
    "No se encontraron recomendaciones en este momento. Intenta de nuevo o actualiza tus preferencias.",
  RECOMMENDATION_GENERATION_FAILED:
    "Ocurrió un problema al generar recomendaciones. Por favor, intenta nuevamente en unos segundos.",
  MEMORY_UPDATED: "Preferencias actualizadas.",
};

export const WELCOME_MESSAGE: UiChatMessage = {
  id: "welcome",
  role: "model",
  text: "Hola, ¿en qué te puedo ayudar?",
  actions: DEFAULT_CHAT_ACTIONS,
};
