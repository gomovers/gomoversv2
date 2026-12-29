/** Dates travel as 2027-01-13 and are always shown day first, whatever the browser language is. */
export const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function fromIso(iso: string): Date | undefined {
  const m = iso.match(/^(\d{4})-(\d\d)-(\d\d)$/);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : undefined;
}

/** 13/01/2027 */
export const dmy = (iso: string) => iso.split("-").reverse().join("/");

/** Today in Queensland, where the trucks are. */
export const todayQld = () => new Date(Date.now() + 10 * 3600_000).toISOString().slice(0, 10);

export const addDays = (iso: string, n: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
