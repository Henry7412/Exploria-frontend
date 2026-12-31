import "server-only";

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type TravelerTip = {
  id: string;
  slug: string;
  author: string;
  rating: number;
  tip: string;
  createdAt: string;
};

const SEEDED_TIPS: Record<string, TravelerTip[]> = {
  "puente-de-los-suspiros": [
    {
      id: "seed-puente-1",
      slug: "puente-de-los-suspiros",
      author: "Camila R.",
      rating: 5,
      tip: "Llega a las 5:00 p. m. para cruzar el puente con luz dorada y luego baja por la Bajada de Baños hacia el mirador.",
      createdAt: "2026-10-12",
    },
    {
      id: "seed-puente-2",
      slug: "puente-de-los-suspiros",
      author: "Lucas M.",
      rating: 5,
      tip: "Las cafeterías alrededor de la plazuela Chabuca Granda son ideales para descansar después de recorrer los murales.",
      createdAt: "2026-11-03",
    },
  ],
  "centro-historico-de-lima": [
    {
      id: "seed-centro-1",
      slug: "centro-historico-de-lima",
      author: "Andrea V.",
      rating: 5,
      tip: "Empieza temprano por San Francisco antes de que lleguen los grupos grandes y llega a la Plaza Mayor para el mediodía.",
      createdAt: "2026-10-19",
    },
  ],
  "huaca-pucllana": [
    {
      id: "seed-huaca-1",
      slug: "huaca-pucllana",
      author: "Diego S.",
      rating: 5,
      tip: "El turno nocturno iluminado tiene una atmósfera increíble; lleva una casaca ligera por la brisa de Miraflores.",
      createdAt: "2026-11-08",
    },
  ],
  "museo-larco": [
    {
      id: "seed-larco-1",
      slug: "museo-larco",
      author: "Valeria P.",
      rating: 5,
      tip: "No te saltes los depósitos visitables de cerámica ni el café en el jardín interior cubierto de buganvillas.",
      createdAt: "2026-10-25",
    },
  ],
  "parque-del-amor": [
    {
      id: "seed-parque-1",
      slug: "parque-del-amor",
      author: "Mateo G.",
      rating: 5,
      tip: "Camina desde el Parque del Amor hasta Larcomar al atardecer: toda la vista al Pacífico vale cada minuto.",
      createdAt: "2026-11-15",
    },
  ],
  "faro-la-marina": [
    {
      id: "seed-faro-1",
      slug: "faro-la-marina",
      author: "Sofía L.",
      rating: 5,
      tip: "Excelente punto de partida para trotar por el malecón o ver los parapentes despegar desde el Parque Raimondi.",
      createdAt: "2026-11-20",
    },
  ],
};

const DATA_FILE = path.join(process.cwd(), ".data", "traveler-tips.json");
const memoryTips = new Map<string, TravelerTip[]>();

async function readPersistedMap(): Promise<Record<string, TravelerTip[]>> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as Record<string, TravelerTip[]>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function writePersistedMap(map: Record<string, TravelerTip[]>): Promise<void> {
  try {
    await mkdir(path.dirname(DATA_FILE), { recursive: true });
    await writeFile(DATA_FILE, JSON.stringify(map, null, 2), "utf8");
  } catch {
    // En entornos de solo lectura el fallback en memoria mantiene los datos durante el proceso.
  }
}

export async function readDestinationTipsFromStore(slug: string): Promise<TravelerTip[]> {
  const persisted = await readPersistedMap();
  const diskItems = persisted[slug] ?? [];
  const memItems = memoryTips.get(slug) ?? [];
  const seeded = SEEDED_TIPS[slug] ?? [];

  const seen = new Set<string>();
  const combined: TravelerTip[] = [];

  for (const item of [...memItems, ...diskItems, ...seeded]) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    combined.push(item);
  }

  return combined;
}

export async function appendDestinationTipToStore(
  slug: string,
  input: { author: string; rating: number; tip: string }
): Promise<TravelerTip> {
  const created: TravelerTip = {
    id: `tip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    slug,
    author: input.author,
    rating: input.rating,
    tip: input.tip,
    createdAt: new Date().toISOString().slice(0, 10),
  };

  const currentMem = memoryTips.get(slug) ?? [];
  memoryTips.set(slug, [created, ...currentMem]);

  const persisted = await readPersistedMap();
  persisted[slug] = [created, ...(persisted[slug] ?? [])];
  await writePersistedMap(persisted);

  return created;
}
