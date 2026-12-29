/** Bookings, confirmations and changes go by SMS, so every lead needs an Australian mobile. */
export const MOBILE_ERROR =
  "Please enter an Australian mobile, like 0412 345 678. Don't have one? Call 0452 261 274 or email contact@gomovers.com.au.";

/** "+61 412 345 678", "(04) 1234 5678" → "0412345678". Null when it is not an Australian mobile. */
export function auMobile(raw: string | null | undefined): string | null {
  if (/[^\d\s()+.\-]/.test(raw ?? "")) return null;
  const m = (raw ?? "").replace(/\D/g, "").match(/^(?:(?:00)?610?|0)?(4\d{8})$/);
  return m ? `0${m[1]}` : null;
}

/** For onChange: the browser then blocks the form and shows the message next to the field. */
export function checkMobile(e: { currentTarget: HTMLInputElement }) {
  const { value } = e.currentTarget;
  e.currentTarget.setCustomValidity(!value || auMobile(value) ? "" : MOBILE_ERROR);
}
