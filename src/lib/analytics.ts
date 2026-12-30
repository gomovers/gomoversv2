/** Google Analytics 4. The tag itself is in __root.tsx; page views are counted by GA4's enhanced measurement. */
export const GA_ID = "G-5LYBEQEZDZ";

type GaEvent = "generate_lead" | "click_to_call" | "click_whatsapp";

/** No parameters on purpose: names, phones, emails and addresses must never reach GA4. */
export function gaEvent(name: GaEvent) {
  (window as typeof window & { gtag?: (...args: unknown[]) => void }).gtag?.("event", name);
}

/** One listener for every phone and WhatsApp link on the site. Returns the clean-up. */
export function trackContactClicks() {
  const onClick = (e: MouseEvent) => {
    const href = (e.target as Element | null)?.closest?.("a[href]")?.getAttribute("href") ?? "";
    if (href.startsWith("tel:")) gaEvent("click_to_call");
    else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) gaEvent("click_whatsapp");
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}
