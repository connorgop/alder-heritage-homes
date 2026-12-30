import { readHoneypot } from "@/lib/honeypot";

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xdaplywz";

export type LeadPayload = {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  situation: string;
  source?: string;
  company_website?: string;
};

async function fallbackDelivery(lead: LeadPayload): Promise<boolean> {
  const formResult = await fetch(FORMSPREE_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      ...lead,
      _subject: `New Cash Offer Request - ${lead.firstName} ${lead.lastName} - ${lead.city}`,
      _replyto: lead.email || "",
    }),
  }).catch(() => null);
  return Boolean(formResult?.ok);
}

export async function submitLeadDurable(lead: LeadPayload): Promise<void> {
  const payload = { ...lead, company_website: lead.company_website || readHoneypot() };
  const server = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => null);

  if (server?.ok) return;
  if (server && server.status !== 502 && server.status !== 503) {
    throw new Error("Lead delivery failed");
  }

  const fallbackOk = await fallbackDelivery(payload);
  if (!fallbackOk) {
    throw new Error("Lead delivery failed");
  }
}
