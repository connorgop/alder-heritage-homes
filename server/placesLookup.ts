import { allowPlaceRequest } from "./leadGuard";

type CacheEntry = { expiresAt: number; value: unknown };

const cache = new Map<string, CacheEntry>();
const CACHE_MS = 60 * 60 * 1000;

function mapsKey(): string {
  return (process.env.GOOGLE_MAPS_API_KEY || process.env.VITE_GOOGLE_MAPS_API_KEY || "").trim();
}

function cached<T>(key: string): T | null {
  const hit = cache.get(key);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    cache.delete(key);
    return null;
  }
  return hit.value as T;
}

function store(key: string, value: unknown) {
  cache.set(key, { expiresAt: Date.now() + CACHE_MS, value });
}

async function googleGet(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Places lookup failed with status ${response.status}`);
  }
  return response.json();
}

export async function autocompleteAddress(ip: string, input: string): Promise<{ ok: true; predictions: { description: string }[] } | { ok: false; status: number; error: string }> {
  const query = input.trim();
  if (query.length < 3) return { ok: true, predictions: [] };
  if (!allowPlaceRequest(ip)) return { ok: false, status: 429, error: "Too many address lookups. Please wait and try again." };

  const cacheKey = `auto:${query.toLowerCase()}`;
  const hit = cached<{ description: string }[]>(cacheKey);
  if (hit) return { ok: true, predictions: hit };

  const key = mapsKey();
  if (!key) return { ok: false, status: 503, error: "Address lookup is unavailable." };

  try {
    const url = new URL("https://maps.googleapis.com/maps/api/place/autocomplete/json");
    url.searchParams.set("input", query);
    url.searchParams.set("types", "address");
    url.searchParams.set("components", "country:us");
    url.searchParams.set("key", key);
    const data = await googleGet(url.toString()) as { status?: string; predictions?: { description?: string }[] };
    if (data.status && data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      return { ok: false, status: 502, error: "Address lookup failed." };
    }
    const predictions = (data.predictions ?? [])
      .map((item) => ({ description: item.description || "" }))
      .filter((item) => item.description);
    store(cacheKey, predictions);
    return { ok: true, predictions };
  } catch (error) {
    console.error("[Places] autocomplete failed:", error);
    return { ok: false, status: 502, error: "Address lookup failed." };
  }
}

export async function geocodeAddress(ip: string, address: string): Promise<{ ok: true; result: { zip: string; formattedAddress: string; neighborhood: string } | null } | { ok: false; status: number; error: string }> {
  const query = address.trim();
  if (!query) return { ok: false, status: 400, error: "Address is required." };
  if (!allowPlaceRequest(ip)) return { ok: false, status: 429, error: "Too many address lookups. Please wait and try again." };

  const cacheKey = `geo:${query.toLowerCase()}`;
  const hit = cached<{ zip: string; formattedAddress: string; neighborhood: string } | null>(cacheKey);
  if (hit !== null || cache.has(cacheKey)) return { ok: true, result: hit };

  const key = mapsKey();
  if (!key) return { ok: false, status: 503, error: "Address lookup is unavailable." };

  try {
    const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
    url.searchParams.set("address", query);
    url.searchParams.set("key", key);
    const data = await googleGet(url.toString()) as {
      status?: string;
      results?: { formatted_address?: string; address_components?: { long_name: string; types: string[] }[] }[];
    };
    if (data.status && data.status !== "OK" && data.status !== "ZERO_RESULTS") {
      return { ok: false, status: 502, error: "Address lookup failed." };
    }
    const first = data.results?.[0];
    if (!first) {
      store(cacheKey, null);
      return { ok: true, result: null };
    }
    let zip = "";
    let neighborhood = "";
    for (const component of first.address_components ?? []) {
      if (component.types.includes("postal_code")) zip = component.long_name;
      if (component.types.includes("neighborhood")) neighborhood = component.long_name;
      if (component.types.includes("sublocality_level_1") && !neighborhood) neighborhood = component.long_name;
    }
    const result = { zip, formattedAddress: first.formatted_address || query, neighborhood };
    store(cacheKey, result);
    return { ok: true, result };
  } catch (error) {
    console.error("[Places] geocode failed:", error);
    return { ok: false, status: 502, error: "Address lookup failed." };
  }
}
