import { deliverLead } from "../server/leadDelivery";

function splitName(name: string): { firstName: string; lastName: string } {
  const parts = name.trim().split(/\s+/);
  return {
    firstName: parts[0] || "Unknown",
    lastName: parts.slice(1).join(" ") || "Not provided",
  };
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as Record<string, string>;
  const phone = (body.phone || "").trim();
  const address = (body.address || "").trim();
  if (phone.length < 7 || !address) {
    return Response.json({ ok: false, error: "Please complete the required fields." }, { status: 400 });
  }
  const names = body.firstName
    ? { firstName: body.firstName, lastName: body.lastName || "Not provided" }
    : splitName(body.name || "Unknown");
  try {
    const delivery = await deliverLead({
      firstName: names.firstName,
      lastName: names.lastName,
      phone,
      email: body.email || null,
      address,
      city: body.city || "Fresno area",
      situation: body.situation || "Website inquiry",
      source: body.source || body._source || "website",
    });
    return Response.json({ ok: true, delivery });
  } catch (error) {
    console.error("[Leads] function failed:", error);
    return Response.json({ ok: false, error: "Could not deliver this lead. Please call (559) 281-8016." }, { status: 502 });
  }
}
