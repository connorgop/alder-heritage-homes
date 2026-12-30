/**
 * Crawl prerendered HTML and fail if any internal href points at a missing page.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PERMANENT_REDIRECTS, resolveRedirect } from "../server/redirects";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const DIST = join(ROOT, "dist", "public");

function walk(dir: string, acc: string[] = []): string[] {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (name === "index.html") acc.push(full);
  }
  return acc;
}

function fileFor(urlPath: string): string {
  if (urlPath === "/") return join(DIST, "index.html");
  return join(DIST, urlPath.replace(/^\//, ""), "index.html");
}

function targetExists(urlPath: string, redirects: Record<string, string>): boolean {
  const redirected = resolveRedirect(urlPath) || redirects[urlPath] || PERMANENT_REDIRECTS[urlPath];
  const target = redirected || urlPath;
  if (existsSync(fileFor(target))) return true;
  const staticFile = join(DIST, target.replace(/^\//, ""));
  if (existsSync(staticFile) && statSync(staticFile).isFile()) return true;
  return false;
}

function normalizeHref(href: string): string | null {
  if (!href || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("sms:")) return null;
  if (href.startsWith("#") || href.startsWith("javascript:")) return null;
  try {
    const url = href.startsWith("http") ? new URL(href) : new URL(href, "https://www.alderheritagehomes.com");
    if (!/alderheritagehomes\.com$/i.test(url.hostname) && href.startsWith("http")) return null;
    let path = url.pathname || "/";
    if (path.length > 1) path = path.replace(/\/+$/, "");
    return path;
  } catch {
    return null;
  }
}

function main() {
  const pages = walk(DIST);
  if (pages.length === 0) {
    console.error("[links] no prerendered HTML found");
    process.exit(1);
  }

  const broken: { from: string; href: string }[] = [];
  const seen = new Set<string>();

  for (const file of pages) {
    const html = readFileSync(file, "utf-8");
    const from = "/" + file.slice(DIST.length + 1).replace(/\/index\.html$/, "").replace(/^index\.html$/, "");
    for (const m of html.matchAll(/\shref=["']([^"']+)["']/g)) {
      const path = normalizeHref(m[1]);
      if (!path) continue;
      if (path.startsWith("/assets/") || path.startsWith("/media/")) continue;
      const key = `${from} -> ${path}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const manifestPath = join(DIST, "valid-paths.json");
      const redirects = existsSync(manifestPath)
        ? (JSON.parse(readFileSync(manifestPath, "utf-8")).redirects ?? {}) as Record<string, string>
        : {};
      if (targetExists(path, redirects)) continue;
      if (path.startsWith("/admin")) continue;
      broken.push({ from, href: path });
    }
  }

  if (broken.length) {
    console.error(`[links] ${broken.length} broken internal links`);
    for (const b of broken.slice(0, 50)) console.error(`  ${b.from} -> ${b.href}`);
    process.exit(1);
  }
  console.log(`[links] checked ${seen.size} internal links across ${pages.length} pages — none broken`);
}

main();
