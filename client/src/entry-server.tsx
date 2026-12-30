import { PassThrough } from "node:stream";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { renderToPipeableStream } from "react-dom/server";
import superjson from "superjson";
import { Router } from "wouter";
import App from "./App";
import { trpc } from "@/lib/trpc";

export interface RenderResult {
  html: string;
  seo?: {
    title?: string;
    description?: string;
    canonical?: string;
    noIndex?: boolean;
    ogImage?: string;
  };
}

export function render(url: string): Promise<RenderResult> {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, enabled: false } },
  });

  (globalThis as typeof globalThis & { __SSR_SEO__?: RenderResult["seo"] }).__SSR_SEO__ = undefined;

  const trpcClient = trpc.createClient({
    links: [
      httpBatchLink({
        url: "http://localhost/api/trpc",
        transformer: superjson,
        fetch() {
          return Promise.resolve(
            new Response(JSON.stringify([]), {
              status: 200,
              headers: { "content-type": "application/json" },
            }),
          );
        },
      }),
    ],
  });

  const app = (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <Router ssrPath={url}>
          <App />
        </Router>
      </QueryClientProvider>
    </trpc.Provider>
  );

  return new Promise((resolve, reject) => {
    const stream = new PassThrough();
    let html = "";
    stream.on("data", chunk => {
      html += chunk.toString();
    });
    stream.on("end", () => {
      resolve({
        html,
        seo: (globalThis as typeof globalThis & { __SSR_SEO__?: RenderResult["seo"] }).__SSR_SEO__,
      });
    });
    stream.on("error", reject);

    const { pipe, abort } = renderToPipeableStream(app, {
      onAllReady() {
        pipe(stream);
      },
      onError(error) {
        reject(error);
      },
    });

    setTimeout(() => abort(), 20_000);
  });
}
