import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { pathToFileURL } from "url";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";
import { PERMANENT_REDIRECTS, resolveRedirect } from "../redirects";

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

function distPublicPath() {
  return process.env.NODE_ENV === "development"
    ? path.resolve(import.meta.dirname, "../..", "dist", "public")
    : path.resolve(import.meta.dirname, "public");
}

function ssrEntryPath() {
  return process.env.NODE_ENV === "development"
    ? path.resolve(import.meta.dirname, "../..", "dist", "server", "entry-server.js")
    : path.resolve(import.meta.dirname, "server", "entry-server.js");
}

function loadManifest(distPath: string): { pages: Set<string>; redirects: Record<string, string> } {
  const manifestPath = path.resolve(distPath, "valid-paths.json");
  if (!fs.existsSync(manifestPath)) return { pages: new Set(), redirects: {} };
  try {
    const raw = JSON.parse(fs.readFileSync(manifestPath, "utf-8")) as {
      pages?: string[];
      redirects?: Record<string, string>;
    };
    return { pages: new Set(raw.pages ?? []), redirects: raw.redirects ?? {} };
  } catch {
    return { pages: new Set(), redirects: {} };
  }
}

function sendHtml(res: express.Response, file: string, status = 200) {
  res.status(status).type("html").sendFile(file);
}

export function serveStatic(app: Express) {
  const distPath = distPublicPath();
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  const manifest = loadManifest(distPath);
  const appRedirects = manifest.redirects;

  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    const urlPath = req.path || "/";
    const target = resolveRedirect(urlPath) || appRedirects[urlPath] || PERMANENT_REDIRECTS[urlPath];
    if (target && target !== urlPath) {
      return res.redirect(301, target);
    }
    next();
  });

  app.use(express.static(distPath, { redirect: false, index: false }));

  app.use("*", async (req, res) => {
    const urlPath = (req.originalUrl.split("?")[0].split("#")[0] || "/").replace(/\/+$/, "") || "/";

    if (urlPath.startsWith("/api/") || urlPath.startsWith("/assets/")) {
      return res.status(404).end();
    }

    if (urlPath === "/") {
      return sendHtml(res, path.resolve(distPath, "index.html"));
    }

    const prerendered = path.resolve(distPath, urlPath.replace(/^\//, ""), "index.html");
    if (prerendered.startsWith(distPath) && fs.existsSync(prerendered)) {
      const isNotFound = urlPath === "/404";
      return sendHtml(res, prerendered, isNotFound ? 404 : 200);
    }

    const known = manifest.pages.has(urlPath) || urlPath.startsWith("/admin") || urlPath.startsWith("/blog/");
    if (known) {
      const ssrFile = ssrEntryPath();
      if (fs.existsSync(ssrFile)) {
        try {
          const mod = await import(pathToFileURL(ssrFile).href) as {
            render: (url: string) => Promise<{ html: string }>;
          };
          const rendered = await mod.render(urlPath);
          const shellPath = fs.existsSync(path.resolve(distPath, "_spa-shell.html"))
            ? path.resolve(distPath, "_spa-shell.html")
            : path.resolve(distPath, "index.html");
          const shell = fs.readFileSync(shellPath, "utf-8");
          const html = shell.replace('<div id="root"></div>', `<div id="root">${rendered.html}</div>`);
          return res.status(200).type("html").send(html);
        } catch (err) {
          console.error("[ssr] fallback failed", urlPath, err);
        }
      }
      const shell = path.resolve(distPath, "_spa-shell.html");
      return sendHtml(res, fs.existsSync(shell) ? shell : path.resolve(distPath, "index.html"));
    }

    const notFound = path.resolve(distPath, "404", "index.html");
    if (fs.existsSync(notFound)) {
      return sendHtml(res, notFound, 404);
    }
    const shell = path.resolve(distPath, "_spa-shell.html");
    return res.status(404).type("html").sendFile(fs.existsSync(shell) ? shell : path.resolve(distPath, "index.html"));
  });
}
