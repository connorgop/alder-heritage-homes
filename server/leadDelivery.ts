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
};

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

async function postNtfy(lead: LeadInput): Promise<boolean> {
  const body = [
    `${lead.firstName} ${lead.lastName}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email || "Not provided"}`,
    `Address: ${lead.address}, ${lead.city}`,
    `Situation: ${lead.situation}`,
    `Source: ${lead.source || "lead-capture"}`,
  ].join("\n");

  const response = await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
    method: "POST",
    headers: {
      Title: `New Lead — ${lead.firstName} ${lead.lastName}`,
      Priority: "urgent",
      Tags: "house,bell,rotating_light",
      "Content-Type": "text/plain",
    },
    body,
  });
  return response.ok;
}

export async function deliverLead(lead: LeadInput): Promise<LeadDeliveryResult> {
  const result: LeadDeliveryResult = { stored: false, formspree: false, ntfy: false };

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

  const [formspree, ntfy] = await Promise.allSettled([postFormspree(lead), postNtfy(lead)]);
  result.formspree = formspree.status === "fulfilled" && formspree.value;
  result.ntfy = ntfy.status === "fulfilled" && ntfy.value;
  if (formspree.status === "rejected") console.error("[Formspree] Failed to forward lead:", formspree.reason);
  if (ntfy.status === "rejected") console.error("[ntfy] Failed to notify owner:", ntfy.reason);

  if (!result.stored && !result.formspree && !result.ntfy) {
    throw new Error("Lead delivery failed on every channel");
  }
  return result;
}
