import { promises as fs } from "fs";
import path from "path";

import type { PriceLookupResult } from "../models";
import type { PriceProvider } from "./PriceProvider";

interface PriceRecord {
  name: string;
  price: number;
  currency?: string;
}

export class MockPriceProvider implements PriceProvider {
  private cache: Map<string, PriceRecord> | null = null;
  private cacheLoadedAt: number | null = null;

  private async ensureCache(): Promise<void> {
    if (this.cache) {
      return;
    }

    const pricesPath = path.resolve(__dirname, "../../../../shared/prices.json");
    const raw = await fs.readFile(pricesPath, "utf-8");
    const records: PriceRecord[] = JSON.parse(raw);
    this.cache = new Map(records.map((record) => [record.name.toLowerCase(), record]));
    this.cacheLoadedAt = Date.now();
  }

  async getPrice(itemName: string): Promise<PriceLookupResult | null> {
    await this.ensureCache();
    if (!this.cache) {
      return null;
    }

    const record = this.cache.get(itemName.toLowerCase());
    if (!record) {
      return null;
    }

    const minutesAgo =
      this.cacheLoadedAt === null
        ? "just now"
        : `${Math.max(1, Math.round((Date.now() - this.cacheLoadedAt) / 60000))} min ago`;

    return {
      item: record.name,
      price: record.price,
      currency: record.currency ?? "USD",
      asOf: minutesAgo,
    };
  }
}

export const mockPriceProvider = new MockPriceProvider();
