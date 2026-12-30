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

const FORMSPREE_ENDPOINT = "https://formspree.io/f/xdaplywz";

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

    if (serverResult && serverResult.status !== 502 && serverResult.status !== 503) {
      const json = await serverResult.json().catch(() => ({}));
      setErrorMessage(
        (json as { error?: string }).error ||
          "Something went wrong. Please call us at (559) 281-8016."
      );
      setState("error");
      return;
    }

    // Fallback: email the lead through Formspree if the server path is unreachable.
    // Do not send lead details to a public notification topic.
    const [formResult] = await Promise.allSettled([
      fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      }),
    ]);

    try {
      if (formResult.status === "fulfilled" && formResult.value.ok) {
        setState("success");
        window.location.href = "/thank-you";
      } else if (formResult.status === "fulfilled") {
        const json = await formResult.value.json().catch(() => ({}));
        setErrorMessage(
          (json as { error?: string }).error ||
            "Something went wrong. Please call us at (559) 281-8016."
        );
        setState("error");
      } else {
        setErrorMessage("Network error. Please call us directly at (559) 281-8016.");
        setState("error");
      }
    } catch {
      setErrorMessage("Network error. Please call us directly at (559) 281-8016.");
      setState("error");
    }
  }

  function reset() {
    setState("idle");
    setErrorMessage("");
  }

  return { state, errorMessage, submit, reset };
}
