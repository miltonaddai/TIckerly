import { HttpError } from "../lib/errors";
import { getQuotes } from "./market";
import type { Quote } from "../types";

const memory = new Map<string, string[]>();

function normalizeSymbol(raw: string) {
  return raw.toUpperCase().replace(/[^A-Z0-9.-]/g, "").slice(0, 12);
}

async function listSymbols(userId: string) {
  return memory.get(userId) ?? [];
}

async function quotesFor(symbols: string[]): Promise<Quote[]> {
  if (!symbols.length) return [];
  const quotes = await getQuotes(symbols);
  const bySymbol = new Map(quotes.map((item) => [item.symbol, item]));
  return symbols.map(
    (symbol) =>
      bySymbol.get(symbol) ?? {
        symbol,
        name: symbol,
        price: 0,
        changePct: 0,
        volume: 0,
      },
  );
}

export async function getWatchlist(userId: string) {
  return quotesFor(await listSymbols(userId));
}

export async function addWatchlistSymbol(userId: string, raw: string, cap: number) {
  const symbol = normalizeSymbol(raw);
  if (!symbol) throw new HttpError("Enter a ticker symbol", 400);
  const current = await listSymbols(userId);
  if (current.includes(symbol)) return quotesFor(current);
  if (current.length >= cap) {
    throw new HttpError("Watchlist limit reached.", 403);
  }

  memory.set(userId, [...current, symbol]);
  return quotesFor([...current, symbol]);
}

export async function removeWatchlistSymbol(userId: string, raw: string) {
  const symbol = normalizeSymbol(raw);
  if (!symbol) throw new HttpError("Enter a ticker symbol", 400);

  const next = (memory.get(userId) ?? []).filter((item) => item !== symbol);
  memory.set(userId, next);
  return quotesFor(next);
}
