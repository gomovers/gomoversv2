const STREET =
  "st|street|rd|road|ave|avenue|dr|drive|ct|court|cres|crescent|hwy|highway|pde|parade|pl|place|tce|terrace|ln|lane|way|cct|circuit|cl|close|blvd|boulevard|esplanade|esp|grove|gr|quay";

export const SUBURB_ERROR = "Please include the suburb, like 12 Smith St, Robina.";

/**
 * Suburb of "Unit 3/12 Smith St, Robina QLD 4226". A plain suburb stays as typed.
 * Empty when there is only a street. Prices use this and never the street name, so
 * "9 Ballina St, Miami" is Miami.
 */
export function suburbOf(address: string): string {
  const s = address.replace(/\s+/g, " ").trim();
  if (!/\d/.test(s)) return s;
  return s
    .replace(/,?\s*\b(australia|qld|queensland|nsw|new south wales)\b\.?/gi, " ")
    .replace(/[\s,]+\d{4}\s*$/, "")
    .replace(new RegExp(`\\d[^,]*?[a-z]\\s+(?:${STREET})\\b\\.?`, "gi"), ",")
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p && !/\d/.test(p) && !/^(unit|level|apt|apartment|the esplanade)$/i.test(p))
    .slice(-1)[0] ?? "";
}

/** Put on an address input: the browser shows the message and stops the form. */
export function checkAddress(e: { currentTarget: HTMLInputElement }) {
  const value = e.currentTarget.value.trim();
  e.currentTarget.setCustomValidity(!value || suburbOf(value) ? "" : SUBURB_ERROR);
}
