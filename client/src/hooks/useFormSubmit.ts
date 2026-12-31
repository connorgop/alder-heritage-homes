/* ============================================================
   useFormSubmit — Alder Heritage Homes
   Posts form data to Formspree → connor@primeinvestpartners.com
   On success, redirects to /thank-you for Google Ads conversion tracking.
   ============================================================ */

import { useState } from "react";
import {
  createLeadConversionId,
  formatLeadAttribution,
  getLeadAttribution,
} from "@/lib/attribution";
import { readHoneypot } from "@/lib/honeypot";

type FormState = "idle" | "submitting" | "success" | "error";

export function useFormSubmit() {
  const [state, setState] = useState<FormState>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function submit(data: Record<string, string>) {
    setState("submitting");
    setErrorMessage("");

    const name = data.name || data.phone || "Unknown";
    const address = data.address || "No address given";
    const phone = data.phone || "No phone";
    const source = data._source || "Website";
    const situation = data.situation ? ` | ${data.situation}` : "";
    const timeline = data.timeline ? ` | Timeline: ${data.timeline}` : "";
    const attribution = getLeadAttribution();
    const attributionSummary = formatLeadAttribution(attribution);
    const conversionId = createLeadConversionId();
    const payload = {
      ...data,
      company_website: data.company_website || readHoneypot(),
      ...attribution,
      attribution: attributionSummary,
      conversionId,
      address,
      phone: data.phone || phone,
      city: data.city || "Fresno area",
      situation: data.situation || situation || "Website inquiry",
      source: source,
      _subject: `🏠 New Lead — ${name} | ${address}`,
      _replyto: data.email || "",
    };

    const serverResult = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    }).catch(() => null);

    if (serverResult?.ok) {
      setState("success");
      window.location.href = "/thank-you";
      return;
    }

    const json = serverResult ? await serverResult.json().catch(() => ({})) : {};
    setErrorMessage(
      (json as { error?: string }).error ||
        "Something went wrong. Please call us at (559) 281-8016."
    );
    setState("error");
  }

  function reset() {
    setState("idle");
    setErrorMessage("");
  }

  return { state, errorMessage, submit, reset };
}
