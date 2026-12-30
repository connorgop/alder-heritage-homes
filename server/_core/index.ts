import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { z } from "zod";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { startCronJobs } from "../cron";
import { deliverLead } from "../leadDelivery";

const leadBody = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  phone: z.string().min(7),
  email: z.string().email().optional().or(z.literal("")),
  address: z.string().min(1),
  city: z.string().optional(),
  situation: z.string().optional(),
  source: z.string().optional(),
  _source: z.string().optional(),
});

function splitName(name: string): { firstName: string; lastName: string } {
  const parts = name.trim().split(/\s+/);
  return {
    firstName: parts[0] || "Unknown",
    lastName: parts.slice(1).join(" ") || "Not provided",
  };
}

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

export async function createApp() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ limit: "1mb", extended: true }));

  app.post("/api/leads", async (req, res) => {
    const parsed = leadBody.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: "Please complete the required fields." });
      return;
    }
    const input = parsed.data;
    const names = input.firstName
      ? { firstName: input.firstName, lastName: input.lastName || "Not provided" }
      : splitName(input.name || "Unknown");
    try {
      const delivery = await deliverLead({
        firstName: names.firstName,
        lastName: names.lastName,
        phone: input.phone,
        email: input.email || null,
        address: input.address,
        city: input.city || "Fresno area",
        situation: input.situation || "Website inquiry",
        source: input.source || input._source || "website",
      });
      res.json({ ok: true, delivery });
    } catch (error) {
      console.error("[Leads] /api/leads failed:", error);
      res.status(502).json({ ok: false, error: "Could not deliver this lead. Please call (559) 281-8016." });
    }
  });

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  return app;
}

async function startServer() {
  const app = await createApp();
  const server = createServer(app);

  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
    startCronJobs();
  });
}

const isDirectRun = process.argv[1]?.includes("index");
if (isDirectRun) {
  startServer().catch(console.error);
}

export default createApp;
