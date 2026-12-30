import type { Request } from "express";
import type { User } from "../../drizzle/schema";

const ADMIN_USER: User = {
  id: 1,
  openId: "owner",
  name: "Owner",
  email: "connor@primeinvestpartners.com",
  loginMethod: "admin-token",
  role: "admin",
  createdAt: new Date(0),
  updatedAt: new Date(0),
  lastSignedIn: new Date(0),
};

function bearerToken(req: Request): string {
  const header = req.headers.authorization;
  if (typeof header === "string" && header.toLowerCase().startsWith("bearer ")) {
    return header.slice(7).trim();
  }
  const alt = req.headers["x-admin-token"];
  return typeof alt === "string" ? alt.trim() : "";
}

export function isPublishedHost(): boolean {
  return (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
}

export function authenticateAdmin(req: Request): User | null {
  const expected = process.env.ADMIN_ACCESS_TOKEN?.trim() ?? "";
  const provided = bearerToken(req);

  if (expected !== "" && provided !== "" && provided === expected) {
    return ADMIN_USER;
  }

  // Local/dev preview: no published host and no token configured.
  if (!isPublishedHost() && expected === "") {
    return ADMIN_USER;
  }

  return null;
}
