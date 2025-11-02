export type IntentType = "price" | "watch" | "unwatch" | "list_watch" | "unknown";

export interface ParsedIntentBase {
  type: IntentType;
  rawText: string;
}

export interface PriceIntent extends ParsedIntentBase {
  type: "price";
  itemName: string;
}

export interface WatchIntent extends ParsedIntentBase {
  type: "watch";
  itemName: string;
  targetPrice: number;
  alertOn: boolean;
}

export interface UnwatchIntent extends ParsedIntentBase {
  type: "unwatch";
  itemName: string;
}

export interface ListWatchIntent extends ParsedIntentBase {
  type: "list_watch";
}

export interface UnknownIntent extends ParsedIntentBase {
  type: "unknown";
}

export type ParsedIntent = PriceIntent | WatchIntent | UnwatchIntent | ListWatchIntent | UnknownIntent;

export interface IntentResponse {
  intent: IntentType;
  message: string;
  latestPrice?: PriceLookupResult;
  watchlist?: WatchlistEntry[];
  data?: Record<string, unknown>;
}

export interface WatchlistEntry {
  itemId: string;
  name: string;
  target: number;
  lastKnownPrice: number | null;
  alertOn: boolean;
}

export interface PriceLookupResult {
  item: string;
  price: number;
  currency: string;
  asOf: string;
}
