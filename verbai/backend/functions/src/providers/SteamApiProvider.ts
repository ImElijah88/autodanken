import type { PriceLookupResult } from "../models";
import type { PriceProvider } from "./PriceProvider";

/**
 * Placeholder provider for future Steam Marketplace integration.
 * Once a real API is available, implement getPrice by calling the
 * official endpoint and normalising the response to PriceLookupResult.
 */
export class SteamApiProvider implements PriceProvider {
  // eslint-disable-next-line @typescript-eslint/require-await
  async getPrice(_itemName: string): Promise<PriceLookupResult | null> {
    throw new Error("SteamApiProvider is not implemented yet. Supply a real API key and implementation here.");
  }
}
