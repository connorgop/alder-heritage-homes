import { readHoneypot } from "@/lib/honeypot";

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

export async function submitLeadDurable(lead: LeadPayload): Promise<void> {
  const payload = { ...lead, company_website: lead.company_website || readHoneypot() };
  const server = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => null);

  if (server?.ok) return;
  throw new Error("Lead delivery failed");
}
