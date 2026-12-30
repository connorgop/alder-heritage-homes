const BASE_URL = "https://www.alderheritagehomes.com";

/** Ensure a path always starts with `/` and never duplicates the host. */
export function normalizePath(path: string | undefined | null): string {
  if (!path) return "/";
  let value = path.trim();
  if (!value) return "/";

  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value.replace(/^(https?:\/\/www\.alderheritagehomes\.com)(?!\/|$)/i, "$1/"));
      value = url.pathname || "/";
    } catch {
      value = "/";
    }
  }

  if (!value.startsWith("/")) value = `/${value}`;
  if (value.length > 1) value = value.replace(/\/+$/, "");
  return value || "/";
}

export function absoluteCanonical(path: string | undefined | null): string {
  const normalized = normalizePath(path);
  return normalized === "/" ? BASE_URL : `${BASE_URL}${normalized}`;
}

export function neighborhoodPath(slug: string, city = "Fresno"): string {
  const trimmed = slug.trim();
  if (!trimmed) return `/${city.toLowerCase()}-neighborhoods`;
  if (trimmed.startsWith("/")) return normalizePath(trimmed);
  if (trimmed.includes("/")) return normalizePath(trimmed);
  return normalizePath(`${city.toLowerCase()}-neighborhoods/${trimmed}`);
}

export function neighborhoodHref(slug: string, city = "Fresno"): string {
  const trimmed = slug.trim();
  if (!trimmed) return `/${city.toLowerCase()}-neighborhoods`;
  if (trimmed.startsWith("/")) return normalizePath(trimmed);
  if (trimmed.includes("/")) return normalizePath(trimmed);
  if (/^(we-buy-houses-|sell-house-fast-|sell-my-house-)/.test(trimmed)) {
    return normalizePath(trimmed);
  }
  return neighborhoodPath(trimmed, city);
}
