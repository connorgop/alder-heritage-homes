import { useEffect, useState } from "react";
import Layout from "@/components/Layout";
import { Phone, Mail, MapPin, Clock, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { useFormSubmit } from "@/hooks/useFormSubmit";
import { useConversionTracking } from "@/hooks/useConversionTracking";
import PageMeta from "@/components/PageMeta";

const PHONE = "(559) 281-8016";
const PHONE_HREF = "tel:5592818016";
const PRIMARY_EMAIL = "connor@primeinvestpartners.com";
const SECONDARY_EMAIL = "connor@primeinvestpartners.com";



export default function Contact() {
  const [step, setStep] = useState<1 | 2>(1);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [situation, setSituation] = useState("");
  const [timeline, setTimeline] = useState("");
  const { state, errorMessage, submit } = useFormSubmit();
  const { trackAddressSubmit, trackPhoneClick } = useConversionTracking();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const piiKeys = ["address", "phone", "name", "situation", "email"];
    let stripped = false;
    for (const key of piiKeys) {
      if (params.has(key)) {
        params.delete(key);
        stripped = true;
      }
    }
    if (stripped) {
      const next = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}`;
      window.history.replaceState({}, "", next);
    }

    try {
      const raw = sessionStorage.getItem("alder_contact_draft");
      if (raw) {
        const draft = JSON.parse(raw) as { address?: string; phone?: string; name?: string; situation?: string };
        sessionStorage.removeItem("alder_contact_draft");
        if (draft.address) {
          setAddress(draft.address);
          setStep(2);
        }
        if (draft.phone) setPhone(draft.phone);
        if (draft.name) setName(draft.name);
        if (draft.situation) setSituation(draft.situation);
      }
    } catch {
      // Ignore a missing or unreadable draft.
    }
  }, []);

  const inputStyle = {
    border: "1px solid oklch(0.88 0.02 85)",
    fontFamily: "'Nunito Sans', sans-serif",
    color: "oklch(0.22 0.01 60)",
    background: "oklch(0.98 0.01 85)",
    borderRadius: "0.5rem",
    padding: "0.75rem 1rem",
    width: "100%",
    outline: "none",
    fontSize: "0.95rem",
    transition: "border-color 0.2s",
  };

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (address.trim().length > 3) {
      trackAddressSubmit();
      setStep(2);
    }
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    await submit({
      address,
      phone,
      name: name || "Not provided",
      situation: situation || "Not provided",
      timeline: timeline || "Not provided",
      _source: "Contact Page Form",
    });
  };

  return (
    <Layout>
      <PageMeta
        title="Get a Cash Offer or Listing Opinion — Fresno Agent & Investor"
        description="Compare your options with Connor Morris: cash offer, listing opinion, as-is sale, probate/title help, tenant or squatter-occupied sale. Licensed CA Agent DRE #02219124."
        path="/contact"
      />
      {/* Hero */}
      <section className="py-20" style={{ background: "oklch(0.22 0.01 60)" }}>
        <div className="container text-center">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold mb-4" style={{ background: "oklch(0.55 0.13 42)", color: "white", fontFamily: "'DM Mono', monospace", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Free Cash Offer
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4" style={{ fontFamily: "'Lora', serif" }}>
            Get Your Free Cash Offer Today
          </h1>
          <p className="text-lg max-w-xl mx-auto" style={{ color: "oklch(0.75 0.01 60)", fontFamily: "'Nunito Sans', sans-serif" }}>
            No obligation. No pressure. Just an honest conversation about your home and your options. We respond within 24 hours.
          </p>
        </div>
      </section>

      {/* Form + Info */}
      <section className="py-20" style={{ background: "oklch(0.97 0.015 85)" }}>
        <div className="container">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Form */}
            <div className="lg:col-span-2">
              {state === "success" ? (
                <div className="p-10 rounded-2xl text-center" style={{ background: "white", border: "2px solid oklch(0.55 0.13 42)" }}>
                  <CheckCircle2 size={56} className="mx-auto mb-4" style={{ color: "oklch(0.55 0.13 42)" }} />
                  <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: "'Lora', serif", color: "oklch(0.22 0.01 60)" }}>
                    We Got Your Request!
                  </h2>
                  <p className="text-lg mb-6" style={{ color: "oklch(0.40 0.01 60)", fontFamily: "'Nunito Sans', sans-serif" }}>
                    Thank you, {name || "there"}. We'll review your property information and reach out within 24 hours with your cash offer.
                  </p>
                  <p className="font-bold" style={{ fontFamily: "'DM Mono', monospace", color: "oklch(0.28 0.05 155)" }}>
                    Need to talk now? Call us: <a href={PHONE_HREF} onClick={trackPhoneClick} style={{ color: "oklch(0.55 0.13 42)" }}>{PHONE}</a>
                  </p>
                </div>
              ) : (
                <div className="p-8 rounded-2xl shadow-sm" style={{ background: "white", border: "1px solid oklch(0.88 0.02 85)" }}>
                  <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Lora', serif", color: "oklch(0.22 0.01 60)" }}>
                    Get Your Cash Offer
                  </h2>
                  <p className="text-sm mb-6" style={{ color: "oklch(0.50 0.01 60)", fontFamily: "'Nunito Sans', sans-serif" }}>
                    Two quick steps — address first, then where to send your offer. Connor can also tell you whether a cash sale, listing, or another option makes the most sense.
                  </p>

                  {/* Step indicator */}
                  <div className="flex items-center gap-2 mb-6">
                    <div className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold text-white" style={{ background: "oklch(0.55 0.13 42)", fontFamily: "'DM Mono', monospace" }}>1</div>
                    <div className="flex-1 h-px" style={{ background: step === 2 ? "oklch(0.55 0.13 42)" : "oklch(0.85 0.02 80)" }} />
                    <div className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold" style={{ background: step === 2 ? "oklch(0.55 0.13 42)" : "oklch(0.90 0.02 80)", color: step === 2 ? "white" : "oklch(0.55 0.01 60)", fontFamily: "'DM Mono', monospace" }}>2</div>
                  </div>

                  {step === 1 ? (
                    <form onSubmit={handleStep1} className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold mb-1.5" style={{ fontFamily: "'Nunito Sans', sans-serif", color: "oklch(0.30 0.01 60)" }}>
                          Property Address *
                        </label>
                        <div className="relative">
                          <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "oklch(0.55 0.13 42)" }} />
                          <input
                            required
                            autoFocus
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="123 Main St, Fresno, CA 93720"
                            className="w-full rounded-lg border text-sm outline-none transition-colors"
                            style={{ ...inputStyle, paddingLeft: "2.25rem" }}
                            onFocus={(e) => e.target.style.borderColor = "oklch(0.55 0.13 42)"}
                            onBlur={(e) => e.target.style.borderColor = "oklch(0.88 0.02 85)"}
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-lg font-bold text-lg text-white transition-all hover:opacity-90"
                        style={{ background: "oklch(0.55 0.13 42)", fontFamily: "'Nunito Sans', sans-serif", boxShadow: "0 4px 16px oklch(0.55 0.13 42 / 0.35)" }}
                      >
                        Continue <ArrowRight size={20} />
                      </button>
                      <p className="text-xs text-center" style={{ color: "oklch(0.55 0.01 60)", fontFamily: "'Nunito Sans', sans-serif" }}>
                        No repairs · No commissions · Close in 3 days
                      </p>
                    </form>
                  ) : (
                    <form onSubmit={handleStep2} className="space-y-4">
                      {/* Address pill */}
                      <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs" style={{ background: "oklch(0.55 0.13 42 / 0.08)", border: "1px solid oklch(0.55 0.13 42 / 0.25)" }}>
                        <MapPin size={13} style={{ color: "oklch(0.55 0.13 42)", flexShrink: 0 }} />
                        <span className="truncate font-semibold" style={{ color: "oklch(0.22 0.01 60)", fontFamily: "'Nunito Sans', sans-serif" }}>{address}</span>
                        <button type="button" onClick={() => setStep(1)} className="ml-auto text-xs underline flex-shrink-0" style={{ color: "oklch(0.55 0.13 42)", background: "none", border: "none", cursor: "pointer", fontFamily: "'DM Mono', monospace" }}>Edit</button>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold mb-1.5" style={{ fontFamily: "'Nunito Sans', sans-serif", color: "oklch(0.30 0.01 60)" }}>
                          Phone Number *
                        </label>
                        <input
                          required
                          autoFocus
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="(559) 555-1234"
                          className="w-full rounded-lg border text-sm outline-none transition-colors"
                          style={inputStyle}
                          onFocus={(e) => e.target.style.borderColor = "oklch(0.55 0.13 42)"}
                          onBlur={(e) => e.target.style.borderColor = "oklch(0.88 0.02 85)"}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold mb-1.5" style={{ fontFamily: "'Nunito Sans', sans-serif", color: "oklch(0.30 0.01 60)" }}>
                          Your Name <span style={{ fontWeight: 400, opacity: 0.6 }}>(optional)</span>
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="First name is fine"
                          className="w-full rounded-lg border text-sm outline-none transition-colors"
                          style={inputStyle}
                          onFocus={(e) => e.target.style.borderColor = "oklch(0.55 0.13 42)"}
                          onBlur={(e) => e.target.style.borderColor = "oklch(0.88 0.02 85)"}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold mb-1.5" style={{ fontFamily: "'Nunito Sans', sans-serif", color: "oklch(0.30 0.01 60)" }}>
                          What is going on with the property?
                        </label>
                        <select
                          value={situation}
                          onChange={(e) => setSituation(e.target.value)}
                          className="w-full rounded-lg border text-sm outline-none transition-colors"
                          style={{ ...inputStyle, color: situation ? "oklch(0.22 0.01 60)" : "oklch(0.55 0.01 60)" }}
                          onFocus={(e) => e.target.style.borderColor = "oklch(0.55 0.13 42)"}
                          onBlur={(e) => e.target.style.borderColor = "oklch(0.88 0.02 85)"}
                        >
                          <option value="">Choose one if it fits</option>
                          <option value="title-deed-issue">Title, deed, lien, or tax issue</option>
                          <option value="squatters">Squatter or unauthorized occupant</option>
                          <option value="tenant-occupied">Tenant-occupied rental / tired landlord</option>
                          <option value="probate-inherited">Probate or inherited home</option>
                          <option value="foreclosure">Foreclosure or behind on payments</option>
                          <option value="repairs">Needs repairs / as-is sale</option>
                          <option value="compare-options">I want to compare cash offer vs listing</option>
                          <option value="other">Other situation</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold mb-1.5" style={{ fontFamily: "'Nunito Sans', sans-serif", color: "oklch(0.30 0.01 60)" }}>
                          Ideal timeline
                        </label>
                        <select
                          value={timeline}
                          onChange={(e) => setTimeline(e.target.value)}
                          className="w-full rounded-lg border text-sm outline-none transition-colors"
                          style={{ ...inputStyle, color: timeline ? "oklch(0.22 0.01 60)" : "oklch(0.55 0.01 60)" }}
                          onFocus={(e) => e.target.style.borderColor = "oklch(0.55 0.13 42)"}
                          onBlur={(e) => e.target.style.borderColor = "oklch(0.88 0.02 85)"}
                        >
                          <option value="">Choose one if you know</option>
                          <option value="asap">As soon as possible</option>
                          <option value="7-14-days">7-14 days</option>
                          <option value="30-days">Within 30 days</option>
                          <option value="60-plus-days">60+ days / exploring options</option>
                          <option value="not-sure">Not sure yet</option>
                        </select>
                      </div>
                      {state === "error" && (
                        <p className="text-sm text-red-600 text-center py-2">{errorMessage}</p>
                      )}
                      <button
                        type="submit"
                        disabled={state === "submitting"}
                        className="w-full flex items-center justify-center gap-2 py-4 rounded-lg font-bold text-lg text-white transition-all hover:opacity-90 disabled:opacity-70"
                        style={{ background: "oklch(0.55 0.13 42)", fontFamily: "'Nunito Sans', sans-serif", boxShadow: "0 4px 16px oklch(0.55 0.13 42 / 0.35)" }}
                      >
                        {state === "submitting" ? (
                          <><Loader2 size={20} className="animate-spin" /> Sending Your Request...</>
                        ) : (
                          <>Get My Free Cash Offer <ArrowRight size={20} /></>
                        )}
                      </button>
                      <p className="text-xs text-center" style={{ color: "oklch(0.55 0.01 60)", fontFamily: "'Nunito Sans', sans-serif", lineHeight: 1.6 }}>
                        By submitting, you consent to receive SMS from Alder Heritage Homes. Msg &amp; data rates may apply. Reply STOP to opt out.{" "}
                        <a href="/privacy-policy" style={{ color: "oklch(0.55 0.13 42)", textDecoration: "underline" }}>Privacy</a>
                      </p>
                    </form>
                  )}
                </div>
              )}
            </div>

            {/* Contact info sidebar */}
            <div className="space-y-6">
              <div className="p-6 rounded-2xl" style={{ background: "oklch(0.28 0.05 155)", color: "white" }}>
                <h3 className="font-bold text-lg mb-5" style={{ fontFamily: "'Lora', serif" }}>Contact Us Directly</h3>
                <div className="space-y-4">
                  <a href={PHONE_HREF} onClick={trackPhoneClick} className="flex items-center gap-3 group">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: "oklch(0.55 0.13 42)" }}>
                      <Phone size={18} className="text-white" />
                    </div>
                    <div>
                      <div className="text-xs mb-0.5" style={{ color: "oklch(0.70 0.02 155)", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.06em" }}>Call or Text</div>
                      <div className="font-bold" style={{ fontFamily: "'DM Mono', monospace" }}>{PHONE}</div>
                    </div>
                  </a>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: "oklch(0.35 0.05 155)" }}>
                      <Mail size={18} className="text-white" />
                    </div>
                    <div>
                      <div className="text-xs mb-0.5" style={{ color: "oklch(0.70 0.02 155)", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.06em" }}>Email</div>
                      <a href={`mailto:${PRIMARY_EMAIL}`} className="font-medium text-sm block hover:underline">{PRIMARY_EMAIL}</a>
                      <a href={`mailto:${SECONDARY_EMAIL}`} className="font-medium text-sm block mt-1 hover:underline" style={{ color: "oklch(0.86 0.02 155)" }}>{SECONDARY_EMAIL}</a>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: "oklch(0.35 0.05 155)" }}>
                      <MapPin size={18} className="text-white" />
                    </div>
                    <div>
                      <div className="text-xs mb-0.5" style={{ color: "oklch(0.70 0.02 155)", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.06em" }}>Service Area</div>
                      <div className="font-medium text-sm">Fresno &amp; Central Valley, CA</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: "oklch(0.35 0.05 155)" }}>
                      <Clock size={18} className="text-white" />
                    </div>
                    <div>
                      <div className="text-xs mb-0.5" style={{ color: "oklch(0.70 0.02 155)", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.06em" }}>Response Time</div>
                      <div className="font-medium text-sm">Within 24 hours</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl" style={{ background: "white", border: "1px solid oklch(0.88 0.02 85)" }}>
                <h3 className="font-bold mb-4" style={{ fontFamily: "'Lora', serif", color: "oklch(0.22 0.01 60)" }}>What to Expect</h3>
                <ul className="space-y-3">
                  {[
                    "We call you within 24 hours",
                    "We research your property",
                    "Written cash offer presented",
                    "No pressure to accept",
                    "Close on your timeline",
                  ].map((s) => (
                    <li key={s} className="flex items-center gap-3 text-sm" style={{ color: "oklch(0.35 0.01 60)", fontFamily: "'Nunito Sans', sans-serif" }}>
                      <CheckCircle2 size={15} style={{ color: "oklch(0.55 0.13 42)", flexShrink: 0 }} />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5 rounded-xl" style={{ background: "oklch(0.55 0.13 42 / 0.08)", border: "1px solid oklch(0.55 0.13 42 / 0.2)" }}>
                <p className="text-sm font-medium" style={{ color: "oklch(0.42 0.13 42)", fontFamily: "'Lora', serif", fontStyle: "italic" }}>
                  "We never pressure anyone. If a cash sale isn't your best option, we'll tell you that — and point you toward what is."
                </p>
                <p className="text-xs mt-2" style={{ fontFamily: "'DM Mono', monospace", color: "oklch(0.55 0.13 42)" }}>— Alder Heritage Homes</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
