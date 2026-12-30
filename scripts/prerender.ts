/**
 * Build-time SSR prerender for every public URL.
 *
 * Unlike the previous Puppeteer pass, this does not need Chrome. Manus publish
 * builds therefore emit fully rendered HTML (title, canonical, H1, body, JSON-LD)
 * that Express can serve from dist/public/<path>/index.html.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const DIST = join(ROOT, "dist", "public");
const SITEMAP = join(ROOT, "client", "public", "sitemap.xml");
const APP_TSX = join(ROOT, "client", "src", "App.tsx");
const BLOG_TSX = join(ROOT, "client", "src", "pages", "Blog.tsx");
const SSR_ENTRY = join(ROOT, "dist", "server", "entry-server.js");
const BASE_URL = "https://www.alderheritagehomes.com";
const LIMIT = process.env.PRERENDER_LIMIT ? Number(process.env.PRERENDER_LIMIT) : Infinity;

interface RenderResult {
  html: string;
  seo?: {
    title?: string;
    description?: string;
    canonical?: string;
    noIndex?: boolean;
    ogImage?: string;
  };
}

function loadSitemapPaths(): string[] {
  if (!existsSync(SITEMAP)) throw new Error(`Sitemap not found at ${SITEMAP}`);
  const xml = readFileSync(SITEMAP, "utf-8");
  const paths: string[] = [];
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const loc = m[1];
    if (!loc.startsWith(BASE_URL)) continue;
    paths.push(loc.slice(BASE_URL.length) || "/");
  }
  return paths;
}

function loadAppPaths(): { pages: string[]; redirects: Record<string, string> } {
  const src = readFileSync(APP_TSX, "utf-8");
  const pages = new Set<string>(["/", "/404"]);
  const redirects: Record<string, string> = {};
  for (const m of src.matchAll(/<Route\s+path="([^"]+)"\s+component=\{(\w+)\}/g)) {
    if (!m[1].includes(":") && !m[1].includes("*")) pages.add(m[1]);
  }
  for (const m of src.matchAll(/<Route\s+path="([^"]+)"\s*>\s*<Redirect\s+to="([^"]+)"\s*\/>\s*<\/Route>/g)) {
    redirects[m[1]] = m[2];
  }
  const blog = readFileSync(BLOG_TSX, "utf-8");
  for (const m of blog.matchAll(/slug:\s*"([^"]+)"/g)) {
    pages.add(`/blog/${m[1]}`);
  }
  return { pages: [...pages], redirects };
}

function hoistHead(appHtml: string): { head: string; body: string } {
  const headParts: string[] = [];
  let body = appHtml;
  const take = (re: RegExp) => {
    body = body.replace(re, match => {
      headParts.push(match);
      return "";
    });
  };
  take(/<title\b[^>]*>[\s\S]*?<\/title>/gi);
  take(/<meta\b[^>]*>/gi);
  take(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi);
  return { head: headParts.join("\n    "), body };
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function metaContent(html: string, attr: "name" | "property", key: string): string | undefined {
  const re = new RegExp(`<meta\\b[^>]*\\b${attr}=["']${key}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0] ?? html.match(new RegExp(`<meta\\b[^>]*\\bcontent=["'][^"']*["'][^>]*\\b${attr}=["']${key}["'][^>]*>`, "i"))?.[0];
  return tag?.match(/\bcontent=["']([^"']*)["']/i)?.[1];
}

function applyTemplate(template: string, urlPath: string, rendered: RenderResult): string {
  const canonical = `${BASE_URL}${urlPath === "/" ? "" : urlPath}`;
  const { body } = hoistHead(rendered.html);
  const templateTitle = template.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "Alder Heritage Homes";
  const templateDescription = template.match(/<meta name="description" content="([^"]*)"/i)?.[1] || "";
  const rawTitle = rendered.seo?.title
    || rendered.html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]
    || templateTitle;
  const title = decodeHtml(rawTitle.replace(/<[^>]+>/g, "").trim());
  const description = decodeHtml(
    rendered.seo?.description
    || metaContent(rendered.html, "name", "description")
    || templateDescription,
  );
  const renderedRobots = metaContent(rendered.html, "name", "robots") || "";
  const robots = rendered.seo?.noIndex || urlPath === "/404" || /noindex/i.test(renderedRobots)
    ? "noindex, nofollow"
    : "index, follow";

  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeAttr(title)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*"\s*\/?>/i, `<meta name="description" content="${escapeAttr(description)}" />`);
  html = html.replace(/<meta name="robots" content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${robots}" />`);
  html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${canonical}" />`);
  html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${escapeAttr(title)}" />`);
  html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${escapeAttr(description)}" />`);
  html = html.replace(/<meta property="og:url" content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${canonical}" />`);
  html = html.replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${escapeAttr(title)}" />`);
  html = html.replace(/<meta name="twitter:description" content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${escapeAttr(description)}" />`);
  html = html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  return html;
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

function destFor(urlPath: string): string {
  if (urlPath === "/") return join(DIST, "index.html");
  return join(DIST, urlPath.replace(/^\//, ""), "index.html");
}

async function main() {
  if (process.env.SKIP_PRERENDER === "1") {
    console.log("[prerender] SKIP_PRERENDER=1 set — skipping prerender step");
    return;
  }
  if (!existsSync(join(DIST, "index.html"))) {
    throw new Error("No dist/public/index.html found — run the client build first.");
  }
  if (!existsSync(SSR_ENTRY)) {
    throw new Error(`SSR bundle missing at ${SSR_ENTRY}. Build the server entry first.`);
  }

  const shellPath = join(DIST, "_spa-shell.html");
  const template = existsSync(shellPath)
    ? readFileSync(shellPath, "utf-8")
    : readFileSync(join(DIST, "index.html"), "utf-8");
  writeFileSync(shellPath, template, "utf-8");

  const { render } = await import(pathToFileURL(SSR_ENTRY).href) as {
    render: (url: string) => Promise<RenderResult>;
  };

  const sitemapPaths = loadSitemapPaths();
  const { pages, redirects } = loadAppPaths();
  const todo = [...new Set(["/", "/404", ...sitemapPaths, ...pages])]
    .filter(path => !path.startsWith("/admin"))
    .slice(0, Math.min(LIMIT, Infinity));

  console.log(`[prerender] SSR rendering ${todo.length} URLs (no Chrome required)`);
  const start = Date.now();
  let ok = 0;
  const failures: { path: string; err: string }[] = [];

  for (const urlPath of todo) {
    try {
      const rendered = await render(urlPath === "/404" ? "/this-route-should-404" : urlPath);
      const html = applyTemplate(template, urlPath, rendered);
      const dest = destFor(urlPath);
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, html, "utf-8");
      ok++;
      if (ok % 50 === 0 || ok === todo.length) {
        console.log(`[prerender] ${ok}/${todo.length} (${((Date.now() - start) / 1000).toFixed(1)}s)`);
      }
    } catch (e) {
      failures.push({ path: urlPath, err: e instanceof Error ? e.message : String(e) });
    }
  }

  writeFileSync(join(DIST, "valid-paths.json"), JSON.stringify({ pages, redirects }, null, 2));
  writeFileSync(join(ROOT, "dist", "redirects.json"), JSON.stringify(redirects, null, 2));
  const notFoundHtml = join(DIST, "404", "index.html");
  if (existsSync(notFoundHtml)) {
    writeFileSync(join(DIST, "404.html"), readFileSync(notFoundHtml, "utf-8"));
  }

  console.log(`[prerender] done in ${((Date.now() - start) / 1000).toFixed(1)}s — ${ok} ok, ${failures.length} fail`);
  if (failures.length) {
    for (const f of failures.slice(0, 20)) console.log(`  ${f.path}: ${f.err}`);
    throw new Error(`Prerender failed for ${failures.length} URL(s)`);
  }
}

main().catch(err => {
  console.error("[prerender] fatal:", err);
  process.exit(1);
});
