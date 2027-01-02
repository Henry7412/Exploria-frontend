import { describe, expect, it } from "vitest";
import {
  safeExternalUrl,
  splitParagraphs,
  toggleInArray,
  toUiMsg,
} from "@/features/chatbot/lib/chat.mappers";
import { MESSAGES } from "@/shared/i18n";

describe("chat.mappers", () => {
  it("bloquea esquemas peligrosos (XSS) y acepta solo http/https", () => {
    expect(safeExternalUrl("https://maps.google.com/?q=Lima")).toBe(
      "https://maps.google.com/?q=Lima"
    );
    expect(safeExternalUrl("http://example.com/ruta")).toBe("http://example.com/ruta");
    expect(safeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(safeExternalUrl("data:text/html,<h1>x</h1>")).toBeNull();
    expect(safeExternalUrl("not-a-url")).toBeNull();
  });

  it("divide párrafos limpios y alterna elementos en arreglos", () => {
    expect(splitParagraphs("Párrafo 1\n\n  Párrafo 2 \n\n\n Párrafo 3")).toEqual([
      "Párrafo 1",
      "Párrafo 2",
      "Párrafo 3",
    ]);
    expect(toggleInArray(["a", "b"], "c")).toEqual(["a", "b", "c"]);
    expect(toggleInArray(["a", "b"], "a")).toEqual(["b"]);
  });

  it("mapea códigos del sistema del backend al idioma activo", () => {
    const enMsg = toUiMsg(
      { _id: "m1", role: "system", value: "CREDITS_SOLD_OUT" },
      MESSAGES.en
    );
    expect(enMsg.text).toBe(MESSAGES.en.chatbot.system.CREDITS_SOLD_OUT);

    const frMsg = toUiMsg(
      { _id: "m2", role: "system", value: "MEMORY_UPDATED" },
      MESSAGES.fr
    );
    expect(frMsg.text).toBe(MESSAGES.fr.chatbot.system.MEMORY_UPDATED);
  });

  it("mapea mensajes con múltiples imágenes y caption por defecto traducido", () => {
    const msg = toUiMsg(
      {
        _id: "m3",
        role: "user",
        value: {
          text: "",
          images: [
            { url: "https://cdn.test/1.jpg" },
            { url: "https://cdn.test/2.jpg" },
          ],
        },
      },
      MESSAGES.en
    );

    expect(msg.imageUrls).toEqual([
      "https://cdn.test/1.jpg",
      "https://cdn.test/2.jpg",
    ]);
    expect(msg.text).toBe("2 images sent");
  });
});
