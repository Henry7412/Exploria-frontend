import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { readDestinationTipsFromStore, type TravelerTip } from "./tips.store";

export function destinationTipsTag(slug: string): string {
  return `destination-tips-${slug}`;
}

export async function getDestinationTips(slug: string): Promise<TravelerTip[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("destination-tips", destinationTipsTag(slug));

  return readDestinationTipsFromStore(slug);
}
