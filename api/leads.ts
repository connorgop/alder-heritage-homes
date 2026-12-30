import pg from "pg";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xdaplywz";
const NTFY_TOPIC = "alder-heritage-leads-cv2026";
const OWNER_EMAIL = "connor@primeinvestpartners.com";

type LeadBody = Record<string, unknown>;

const hits = new Map<string, { count: number; resetAt: number }>();

function clientIp(headers: Headers | Record<string, unknown>): string {
  const read = (name: string) => {
    if (headers instanceof Headers) return headers.get(name) ?? "";
    const value = headers[name] ?? headers[name.toLowerCase()];
    return typeof value === "string" ? value : "";
  };
  return read("x-forwarded-for").split(",")[0]?.trim() || read("x-real-ip").trim() || "unknown";
}

function allow(ip: string): boolean {
  const now = Date.now();
  const current = hits.get(ip);
  if (!current || current.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  if (current.count >= 5) return false;
  current.count += 1;
  return true;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function splitName(name: string): { firstName: string; lastName: string } {
  const parts = name.trim().split(/\s+/);
  return {
    firstName: parts[0] || "Unknown",
    lastName: parts.slice(1).join(" ") || "Not provided",
  };
}

async function storeLead(lead: {
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  situation: string;
  source: string;
}): Promise<boolean> {
  const url = process.env.DATABASE_URL?.trim() ?? "";
  if (!url) {
    console.error("[Leads] DATABASE_URL is not set");
    return false;
  }
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    await client.query(`
      create table if not exists leads (
        id serial primary key,
        "firstName" varchar(100) not null,
        "lastName" varchar(100) not null,
        phone varchar(30) not null,
        email varchar(320),
        address varchar(255) not null,
        city varchar(100) not null,
        situation text not null,
        source varchar(100) default 'lead-capture',
        status varchar(20) not null default 'new',
        "createdAt" timestamptz not null default now(),
        "updatedAt" timestamptz not null default now()
      )
    `);
    await client.query(
      `insert into leads ("firstName", "lastName", phone, email, address, city, situation, source, status)
       values ($1, $2, $3, $4, $5, $6, $7, $8, 'new')`,
      [lead.firstName, lead.lastName, lead.phone, lead.email, lead.address, lead.city, lead.situation, lead.source],
    );
    return true;
  } finally {
    await client.end();
  }
}

async function postFormspree(lead: {
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  situation: string;
  source: string;
}): Promise<boolean> {
  const formData = new URLSearchParams();
  formData.append("firstName", lead.firstName);
  formData.append("lastName", lead.lastName);
  formData.append("phone", lead.phone);
  formData.append("email", lead.email || "");
  formData.append("address", lead.address);
  formData.append("city", lead.city);
  formData.append("situation", lead.situation);
  formData.append("source", lead.source);
  formData.append("_replyto", lead.email || OWNER_EMAIL);
  formData.append("_subject", `New Cash Offer Request - ${lead.firstName} ${lead.lastName} - ${lead.city}`);
  const response = await fetch(FORMSPREE_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: formData.toString(),
  });
  const result = (await response.json().catch(() => ({}))) as { ok?: boolean };
  return response.ok && result.ok !== false;
}

async function sendLeadEmail(lead: {
  firstName: string;
  lastName: string;
  phone: string;
  email: string | null;
  address: string;
  city: string;
  situation: string;
  source: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  if (!apiKey) {
    console.warn("[Email] RESEND_API_KEY is not set");
    return false;
  }
  const name = `${lead.firstName} ${lead.lastName}`.trim();
  const from = process.env.LEAD_FROM_EMAIL?.trim() || "Alder Heritage Homes <beth.t@example.com>";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [OWNER_EMAIL],
      subject: `New lead: ${name} - ${lead.city}`,
      text: [
        `Name: ${name}`,
        `Phone: ${lead.phone}`,
        `Email: ${lead.email || "Not provided"}`,
        `Address: ${lead.address}`,
        `City: ${lead.city}`,
        `Situation: ${lead.situation}`,
        `Source: ${lead.source}`,
      ].join("\n"),
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("[Email] Resend rejected the lead email:", response.status, detail.slice(0, 300));
    return false;
  }
  return true;
}

async function postNtfy(): Promise<boolean> {
  const response = await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
    method: "POST",
    headers: {
      Title: "New lead",
      Priority: "urgent",
      Tags: "house,bell",
      "Content-Type": "text/plain",
    },
    body: "New lead, check email",
  });
  return response.ok;
}

async function handleLead(body: LeadBody, ip: string): Promise<Response> {
  if (!allow(ip)) {
    return Response.json({ ok: false, error: "Too many requests. Please call (559) 281-8016." }, { status: 429 });
  }
  if (text(body.company_website)) {
    return Response.json({ ok: true });
  }

  const phone = text(body.phone);
  const address = text(body.address);
  if (phone.length < 7 || !address) {
    return Response.json({ ok: false, error: "Please complete the required fields." }, { status: 400 });
  }

  const names = text(body.firstName)
    ? { firstName: text(body.firstName), lastName: text(body.lastName) || "Not provided" }
    : splitName(text(body.name) || "Unknown");
  const lead = {
    firstName: names.firstName,
    lastName: names.lastName,
    phone,
    email: text(body.email) || null,
    address,
    city: text(body.city) || "Fresno area",
    situation: text(body.situation) || text(body.message) || "Website inquiry",
    source: text(body._source) || text(body.source) || "website",
  };

  const stored = await storeLead(lead).catch((error) => {
    console.error("[Leads] Failed to store lead:", error);
    return false;
  });
  const [email, formspree, ntfy] = await Promise.allSettled([sendLeadEmail(lead), postFormspree(lead), postNtfy()]);
  const emailOk = email.status === "fulfilled" && email.value;
  const formOk = formspree.status === "fulfilled" && formspree.value;
  const ntfyOk = ntfy.status === "fulfilled" && ntfy.value;
  if (!stored && !emailOk && !formOk && !ntfyOk) {
    return Response.json({ ok: false, error: "Could not deliver this lead. Please call (559) 281-8016." }, { status: 502 });
  }
  return Response.json({ ok: true, delivery: { stored, email: emailOk, formspree: formOk, ntfy: ntfyOk } });
}

function isPlainObject(value: unknown): value is LeadBody {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype;
}

async function bodyFrom(request: Request | { body?: unknown; json?: () => Promise<unknown> }): Promise<LeadBody> {
  const existing = (request as { body?: unknown }).body;
  if (isPlainObject(existing)) return existing;
  if (typeof existing === "string") {
    try {
      const parsed = JSON.parse(existing) as unknown;
      return isPlainObject(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  if (typeof (request as Request).json === "function") {
    const parsed = await (request as Request).json().catch(() => ({}));
    return isPlainObject(parsed) ? parsed : {};
  }
  return {};
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await bodyFrom(request);
    return await handleLead(body, clientIp(request.headers));
  } catch (error) {
    console.error("[Leads] function failed:", error);
    return Response.json({ ok: false, error: "Could not deliver this lead. Please call (559) 281-8016." }, { status: 502 });
  }
}

export async function GET(): Promise<Response> {
  return Response.json({ ok: false, error: "POST a lead to this endpoint." }, { status: 405 });
}

export default async function handler(
  req: { method?: string; body?: unknown; headers?: Record<string, unknown> },
  res?: { status: (code: number) => { json: (body: unknown) => void }; setHeader?: (name: string, value: string) => void },
) {
  if (!res) {
    return POST(req as unknown as Request);
  }
  if ((req.method || "GET").toUpperCase() !== "POST") {
    res.status(405).json({ ok: false, error: "POST a lead to this endpoint." });
    return;
  }
  const response = await handleLead(await bodyFrom(req), clientIp(req.headers ?? {})).catch((error) => {
    console.error("[Leads] function failed:", error);
    return Response.json({ ok: false, error: "Could not deliver this lead. Please call (559) 281-8016." }, { status: 502 });
  });
  const payload = await response.json();
  res.status(response.status).json(payload);
}
