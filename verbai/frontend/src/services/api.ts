export interface PriceData {
  item: string;
  price: number;
  currency: string;
  asOf: string;
}

export interface WatchlistEntry {
  itemId: string;
  name: string;
  target: number;
  lastKnownPrice: number | null;
  alertOn: boolean;
}

export interface IntentApiResponse {
  intent: string;
  message: string;
  latestPrice?: PriceData;
  watchlist?: WatchlistEntry[];
  data?: {
    entry?: WatchlistEntry;
  };
}

const DEFAULT_ENDPOINT = "http://127.0.0.1:5001/verbai/us-central1/intent";

function getEndpoint(): string {
  return process.env.EXPO_PUBLIC_BACKEND_URL ?? DEFAULT_ENDPOINT;
}

async function request(text: string, uid?: string): Promise<IntentApiResponse> {
  const response = await fetch(getEndpoint(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text, uid }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error ?? "Failed to call backend");
  }

  return (await response.json()) as IntentApiResponse;
}

export async function postIntent(text: string, uid?: string): Promise<IntentApiResponse> {
  return request(text, uid);
}

export async function fetchWatchlist(uid?: string): Promise<WatchlistEntry[]> {
  const result = await request("list watch", uid);
  return result.watchlist ?? [];
}

export async function updateWatchAlert(entry: WatchlistEntry, alertOn: boolean, uid?: string): Promise<IntentApiResponse> {
  return request(`watch ${entry.name} ${entry.target} ${alertOn ? "on" : "off"}`, uid);
}

export async function removeWatch(entry: WatchlistEntry, uid?: string): Promise<IntentApiResponse> {
  return request(`unwatch ${entry.name}`, uid);
}
