import { TRPCError } from "@trpc/server";
import { FORMSPREE_ENDPOINT, NTFY_TOPIC, OWNER_EMAIL } from "../leadDelivery";

export type NotificationPayload = {
  title: string;
  content: string;
};

const TITLE_MAX_LENGTH = 1200;
const CONTENT_MAX_LENGTH = 20000;

const trimValue = (value: string): string => value.trim();
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const validatePayload = (input: NotificationPayload): NotificationPayload => {
  if (!isNonEmptyString(input.title)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification title is required.",
    });
  }
  if (!isNonEmptyString(input.content)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Notification content is required.",
    });
  }

  const title = trimValue(input.title);
  const content = trimValue(input.content);

  if (title.length > TITLE_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification title must be at most ${TITLE_MAX_LENGTH} characters.`,
    });
  }

  if (content.length > CONTENT_MAX_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Notification content must be at most ${CONTENT_MAX_LENGTH} characters.`,
    });
  }

  return { title, content };
};

/**
 * Off-Manus owner notification: email through the existing Formspree form
 * and a phone push through the existing ntfy topic.
 */
export async function notifyOwner(payload: NotificationPayload): Promise<boolean> {
  const { title, content } = validatePayload(payload);

  const formData = new URLSearchParams();
  formData.append("name", "Alder Heritage Homes");
  formData.append("email", OWNER_EMAIL);
  formData.append("message", content);
  formData.append("_subject", title);

  const [formspree, ntfy] = await Promise.allSettled([
    fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: formData.toString(),
    }),
    fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
      method: "POST",
      headers: {
        Title: "New lead",
        Priority: "default",
        Tags: "house",
        "Content-Type": "text/plain",
      },
      body: "New lead, check email",
    }),
  ]);

  const formOk = formspree.status === "fulfilled" && formspree.value.ok;
  const ntfyOk = ntfy.status === "fulfilled" && ntfy.value.ok;
  if (!formOk) console.warn("[Notification] Formspree delivery failed");
  if (!ntfyOk) console.warn("[Notification] ntfy delivery failed");
  return formOk || ntfyOk;
}
