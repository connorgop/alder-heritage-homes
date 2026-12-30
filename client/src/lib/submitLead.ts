const FORMSPREE_ENDPOINT = "https://formspree.io/f/xdaplywz";
const NTFY_TOPIC = "alder-heritage-leads-cv2026";

export type LeadPayload = {
  firstName: string;
  lastName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  situation: string;
  source?: string;
};

async function fallbackDelivery(lead: LeadPayload): Promise<boolean> {
  const [formResult] = await Promise.allSettled([
    fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        ...lead,
        _subject: `New Cash Offer Request - ${lead.firstName} ${lead.lastName} - ${lead.city}`,
        _replyto: lead.email || "",
      }),
    }),
    fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
      method: "POST",
      headers: {
        Title: `New Lead — ${lead.firstName} ${lead.lastName}`,
        Priority: "urgent",
        Tags: "house,bell,rotating_light",
        "Content-Type": "text/plain",
      },
      body: `${lead.firstName} ${lead.lastName}\n${lead.phone}\n${lead.address}, ${lead.city}\n${lead.situation}`,
    }).catch(() => null),
  ]);
  return formResult.status === "fulfilled" && formResult.value.ok;
}

export async function submitLeadDurable(lead: LeadPayload): Promise<void> {
  const server = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(lead),
  }).catch(() => null);

  if (server?.ok) return;

  const fallbackOk = await fallbackDelivery(lead);
  if (!fallbackOk) {
    throw new Error("Lead delivery failed");
  }
}
