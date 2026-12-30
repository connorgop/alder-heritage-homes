import { insertLead } from "./db";

export const FORMSPREE_ENDPOINT = "https://formspree.io/f/xdaplywz";
export const NTFY_TOPIC = "alder-heritage-leads-cv2026";
export const OWNER_EMAIL = "connor@primeinvestpartners.com";

export type LeadInput = {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string | null;
  address: string;
  city: string;
  situation: string;
  source?: string;
};

export type LeadDeliveryResult = {
  stored: boolean;
  formspree: boolean;
  ntfy: boolean;
  email: boolean;
};

export async function sendLeadEmail(lead: LeadInput): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  if (!apiKey) {
    console.warn("[Email] RESEND_API_KEY is not set");
    return false;
  }
  const name = `${lead.firstName} ${lead.lastName}`.trim();
  const from = process.env.LEAD_FROM_EMAIL?.trim() || "Alder Heritage Homes <beth.t@example.com>";
  const text = [
    `Name: ${name}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email || "Not provided"}`,
    `Address: ${lead.address}`,
    `City: ${lead.city}`,
    `Situation: ${lead.situation}`,
    `Source: ${lead.source || "lead-capture"}`,
  ].join("\n");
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
      text,
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("[Email] Resend rejected the lead email:", response.status, detail.slice(0, 300));
    return false;
  }
  return true;
}

async function postFormspree(lead: LeadInput): Promise<boolean> {
  const formData = new URLSearchParams();
  formData.append("firstName", lead.firstName);
  formData.append("lastName", lead.lastName);
  formData.append("phone", lead.phone);
  formData.append("email", lead.email || "");
  formData.append("address", lead.address);
  formData.append("city", lead.city);
  formData.append("situation", lead.situation);
  formData.append("source", lead.source || "lead-capture");
  formData.append("_replyto", lead.email || OWNER_EMAIL);
  formData.append(
    "_subject",
    `New Cash Offer Request - ${lead.firstName} ${lead.lastName} - ${lead.city}`,
  );

  const response = await fetch(FORMSPREE_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: formData.toString(),
  });
  const result = (await response.json().catch(() => ({}))) as { ok?: boolean };
  if (!response.ok || result.ok === false) {
    console.warn("[Formspree] Submission warning:", result);
    return false;
  }
  return true;
}

async function postNtfy(_lead: LeadInput): Promise<boolean> {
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

export async function deliverLead(lead: LeadInput): Promise<LeadDeliveryResult> {
  const result: LeadDeliveryResult = { stored: false, formspree: false, ntfy: false, email: false };

  try {
    await insertLead({
      firstName: lead.firstName,
      lastName: lead.lastName,
      phone: lead.phone,
      email: lead.email || null,
      address: lead.address,
      city: lead.city,
      situation: lead.situation,
      source: lead.source || "lead-capture",
      status: "new",
    });
    result.stored = true;
  } catch (error) {
    console.error("[Leads] Failed to store lead:", error);
  }

  const [email, formspree, ntfy] = await Promise.allSettled([sendLeadEmail(lead), postFormspree(lead), postNtfy(lead)]);
  result.email = email.status === "fulfilled" && email.value;
  result.formspree = formspree.status === "fulfilled" && formspree.value;
  result.ntfy = ntfy.status === "fulfilled" && ntfy.value;
  if (email.status === "rejected") console.error("[Email] Failed to send lead email:", email.reason);
  if (formspree.status === "rejected") console.error("[Formspree] Failed to forward lead:", formspree.reason);
  if (ntfy.status === "rejected") console.error("[ntfy] Failed to notify owner:", ntfy.reason);

  if (!result.stored && !result.email && !result.formspree && !result.ntfy) {
    throw new Error("Lead delivery failed on every channel");
  }
  return result;
}
