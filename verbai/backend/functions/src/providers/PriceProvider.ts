import type { PriceLookupResult } from "../models";

export interface PriceProvider {
  getPrice(itemName: string): Promise<PriceLookupResult | null>;
}
