/* ============================================================
   TAWK.TO LIVE CHAT WIDGET — Alder Heritage Homes
   Loaded only after a real user interaction so crawlers never see
   Tawk rewrite document.title to "1 new message".
   ============================================================ */
import { useEffect } from "react";

const TAWK_PROPERTY_ID = "69ced4668153c41c3b4dcdb1";
const TAWK_WIDGET_ID = "1jl7urchr";

declare global {
  interface Window {
    Tawk_API?: {
      customStyle?: object;
      onLoad?: () => void;
      onStatusChange?: (status: string) => void;
    };
    Tawk_LoadStart?: Date;
  }
}

function loadTawk() {
  if (document.querySelector(`script[src*="embed.tawk.to"]`)) return;

  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_LoadStart = new Date();
  window.Tawk_API.customStyle = { zIndex: 999 };

  const originalTitle = document.title;
  window.Tawk_API.onLoad = function () {
    // Keep the page title stable if Tawk tries to flash unread-message titles.
    const titleDescriptor = Object.getOwnPropertyDescriptor(Document.prototype, "title")
      || Object.getOwnPropertyDescriptor(HTMLDocument.prototype, "title");
    if (!titleDescriptor?.set || !titleDescriptor.get) return;
    Object.defineProperty(document, "title", {
      configurable: true,
      get() {
        return titleDescriptor.get!.call(document);
      },
      set(value: string) {
        if (typeof value === "string" && /new message/i.test(value)) {
          titleDescriptor.set!.call(document, originalTitle || titleDescriptor.get!.call(document));
          return;
        }
        titleDescriptor.set!.call(document, value);
      },
    });
  };

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;
  script.charset = "UTF-8";
  script.setAttribute("crossorigin", "*");
  document.head.appendChild(script);
}

export default function TawkChat() {
  useEffect(() => {
    const events: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "scroll", "touchstart"];
    const onInteract = () => {
      loadTawk();
      events.forEach(event => window.removeEventListener(event, onInteract));
    };
    events.forEach(event => window.addEventListener(event, onInteract, { passive: true }));
    return () => {
      events.forEach(event => window.removeEventListener(event, onInteract));
    };
  }, []);

  return null;
}
