import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "../server/routers";
import { authenticateAdmin } from "../server/_core/adminAuth";

async function handler(request: Request) {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: request,
    router: appRouter,
    createContext: async () => ({
      req: {
        headers: Object.fromEntries(request.headers.entries()),
        protocol: "https",
      },
      res: {
        clearCookie: () => undefined,
      },
      user: authenticateAdmin({
        headers: Object.fromEntries(request.headers.entries()),
      } as never),
    }),
  });
}

export const GET = handler;
export const POST = handler;
