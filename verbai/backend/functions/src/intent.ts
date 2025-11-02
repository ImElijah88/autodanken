import admin, { firestore } from "firebase-admin";

import {
  type IntentResponse,
  type ParsedIntent,
  type PriceIntent,
  type WatchIntent,
  type UnwatchIntent,
  type ListWatchIntent,
  type PriceLookupResult,
  type WatchlistEntry,
} from "./models";
import type { PriceProvider } from "./providers/PriceProvider";
import { mockPriceProvider } from "./providers/MockPriceProvider";
import type { IntentRequest } from "./validators";

const DEFAULT_USER_ID = "demoUser";
const USERS_COLLECTION = "users";

function getDb(): firestore.Firestore {
  if (admin.apps.length === 0) {
    admin.initializeApp();
  }
  return admin.firestore();
}

export function parseIntent(text: string): ParsedIntent {
  const rawText = text.trim();
  const lower = rawText.toLowerCase();

  if (lower.startsWith("price ")) {
    const itemName = rawText.slice(6).trim();
    if (!itemName) {
      return { type: "unknown", rawText };
    }
    return { type: "price", itemName, rawText } as PriceIntent;
  }

  if (lower.startsWith("watch ")) {
    const watchMatch = rawText.match(/^watch\s+(.+)\s+(\d+(?:\.\d+)?)\s*(on|off)?$/i);
    if (!watchMatch) {
      return { type: "unknown", rawText };
    }
    const [, itemName, priceStr, alertFlag] = watchMatch;
    const targetPrice = Number.parseFloat(priceStr);
    if (Number.isNaN(targetPrice)) {
      return { type: "unknown", rawText };
    }
    const alertOn = alertFlag ? alertFlag.toLowerCase() === "on" : true;
    return {
      type: "watch",
      itemName: itemName.trim(),
      targetPrice,
      alertOn,
      rawText,
    } as WatchIntent;
  }

  if (lower.startsWith("unwatch ")) {
    const itemName = rawText.slice(8).trim();
    if (!itemName) {
      return { type: "unknown", rawText };
    }
    return { type: "unwatch", itemName, rawText } as UnwatchIntent;
  }

  if (lower === "list watch" || lower === "list watchlist") {
    return { type: "list_watch", rawText } as ListWatchIntent;
  }

  return { type: "unknown", rawText };
}

function makeItemId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function lookupPrice(
  itemName: string,
  provider: PriceProvider,
): Promise<{ result: PriceLookupResult | null; message: string }> {
  const lookup = await provider.getPrice(itemName);
  if (!lookup) {
    return { result: null, message: "Item not found. Add it manually?" };
  }

  const message = `${lookup.item} currently sells for $${lookup.price.toFixed(2)} (${lookup.asOf}).`;
  return { result: lookup, message };
}

async function handlePriceIntent(intent: PriceIntent, provider: PriceProvider): Promise<IntentResponse> {
  const { result, message } = await lookupPrice(intent.itemName, provider);
  return {
    intent: "price",
    message,
    latestPrice: result ?? undefined,
  };
}

async function handleWatchIntent(intent: WatchIntent, userId: string, provider: PriceProvider): Promise<IntentResponse> {
  const watchlistRef = getDb().collection(USERS_COLLECTION).doc(userId).collection("watchlist");
  const docRef = watchlistRef.doc(makeItemId(intent.itemName));

  const existing = await docRef.get();
  const { result: priceLookup } = await lookupPrice(intent.itemName, provider);

  const entry = {
    itemId: docRef.id,
    name: intent.itemName,
    target: intent.targetPrice,
    lastKnownPrice: priceLookup?.price ?? null,
    alertOn: intent.alertOn,
  };

  await docRef.set(entry, { merge: true });

  const verb = existing.exists ? "Updated" : "Added";
  const message = `${verb} watch for ${intent.itemName} @ $${intent.targetPrice.toFixed(2)} (alerts ${intent.alertOn ? "on" : "off"}).`;

  return {
    intent: "watch",
    message,
    latestPrice: priceLookup ?? undefined,
    data: { entry },
    watchlist: await fetchWatchlist(userId),
  };
}

async function handleUnwatchIntent(intent: UnwatchIntent, userId: string): Promise<IntentResponse> {
  const watchlistRef = getDb().collection(USERS_COLLECTION).doc(userId).collection("watchlist");
  const docRef = watchlistRef.doc(makeItemId(intent.itemName));
  const snapshot = await docRef.get();

  if (!snapshot.exists) {
    return {
      intent: "unwatch",
      message: `${intent.itemName} was not on your watchlist.`,
    };
  }

  await docRef.delete();
  return {
    intent: "unwatch",
    message: `Removed ${intent.itemName} from your watchlist.`,
    watchlist: await fetchWatchlist(userId),
  };
}

async function fetchWatchlist(userId: string): Promise<WatchlistEntry[]> {
  const watchlistRef = getDb().collection(USERS_COLLECTION).doc(userId).collection("watchlist");
  const snapshot = await watchlistRef.orderBy("name").get();
  return snapshot.docs.map((doc) => doc.data() as WatchlistEntry);
}

async function handleListIntent(userId: string): Promise<IntentResponse> {
  const watchlist = await fetchWatchlist(userId);

  if (watchlist.length === 0) {
    return {
      intent: "list_watch",
      message: "Your watchlist is empty. Try adding an item with: watch <item> <targetPrice>",
      watchlist: [],
    };
  }

  return {
    intent: "list_watch",
    message: `You are watching ${watchlist.length} item(s).`,
    watchlist,
  };
}

export async function handleIntent(
  request: IntentRequest,
  provider: PriceProvider = mockPriceProvider,
): Promise<IntentResponse> {
  const parsed = parseIntent(request.text);
  const userId = request.uid ?? DEFAULT_USER_ID;

  switch (parsed.type) {
    case "price":
      return handlePriceIntent(parsed, provider);
    case "watch":
      return handleWatchIntent(parsed, userId, provider);
    case "unwatch":
      return handleUnwatchIntent(parsed, userId);
    case "list_watch":
      return handleListIntent(userId);
    default:
      return {
        intent: "unknown",
        message:
          "Command not recognised. Try one of: price <item>, watch <item> <target>, unwatch <item>, list watch.",
      };
  }
}
