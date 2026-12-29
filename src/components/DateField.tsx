import { useEffect, useRef, useState } from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { addDays, dmy, fromIso, todayQld, toIso } from "@/lib/dates";
import type { ClosedDays } from "@/server/onlineBooking";
import { cn } from "@/lib/utils";

/**
 * Our own calendar: a native date field shows month first on American browsers and
 * cannot grey out days. `load` brings the days we have no crew. If it fails, only
 * past days and Sundays are closed, so nobody is stopped from asking for a quote.
 */
export function DateField({
  id,
  name,
  label,
  value,
  onChange,
  load,
  maxDays,
  className,
}: {
  id: string;
  name: string;
  /** Read out by screen readers. */
  label: string;
  value: string;
  onChange: (iso: string) => void;
  load?: () => Promise<ClosedDays | null>;
  maxDays?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<ClosedDays | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  // Still needed while the calendar closes: it is drawn until the animation ends.
  const today = todayQld();
  const closed = new Set(info?.closed);
  const booked = new Set(info?.booked);

  // Asked for before the calendar opens, so nobody waits; refreshed on opening, when the
  // size and suburbs are known.
  const first = useRef(load);
  useEffect(() => {
    first
      .current?.()
      .then((x) => setInfo((now) => now ?? x))
      .catch(() => {});
  }, []);

  const isClosed = (d: Date) => {
    const iso = toIso(d);
    if (iso < (info?.from ?? addDays(today, 1))) return true;
    if (maxDays && iso > addDays(today, maxDays)) return true;
    return !!load && (d.getDay() === 0 || closed.has(iso));
  };

  const toggle = async (next: boolean) => {
    setOpen(next);
    if (!next || !load) return;
    setBusy(!info);
    const fresh = await load().catch(() => null);
    if (fresh) setInfo(fresh);
    setBusy(false);
  };

  return (
    <Popover open={open} onOpenChange={toggle}>
      <div className="relative">
        {/* Carries the value and lets the browser say "fill in this field". */}
        <input
          name={name}
          value={value}
          onChange={() => {}}
          onFocus={() => button.current?.focus()}
          required
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
        />
        <PopoverTrigger asChild>
          <button
            ref={button}
            id={id}
            type="button"
            aria-label={`${label}: ${value ? dmy(value) : "choose a day"}`}
            className={cn("relative flex w-full items-center gap-2 text-left", className)}
          >
            <CalendarIcon className="h-4 w-4 shrink-0 text-muted-foreground" />
            <span className={value ? "text-primary" : "text-muted-foreground"}>
              {value ? dmy(value) : "DD/MM/YYYY"}
            </span>
          </button>
        </PopoverTrigger>
      </div>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          weekStartsOn={1}
          selected={fromIso(value)}
          defaultMonth={fromIso(value || addDays(todayQld(), 1))}
          startMonth={fromIso(todayQld())}
          disabled={busy ? () => true : isClosed}
          modifiers={{ booked: (d) => !busy && booked.has(toIso(d)) }}
          modifiersClassNames={{
            booked:
              "opacity-100! [&>button]:line-through [&>button]:decoration-2 [&>button]:opacity-100! [&>button]:text-muted-foreground",
          }}
          labels={{
            labelDayButton: (d, m) =>
              `${d.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" })}${m.booked ? ", fully booked" : ""}${m.selected ? ", selected" : ""}`,
          }}
          onSelect={(d) => {
            if (!d) return;
            onChange(toIso(d));
            setOpen(false);
          }}
          className="[--cell-size:2.5rem]"
        />
        {load && (
          <p role="status" className="max-w-72 px-4 pb-4 text-xs text-muted-foreground">
            {busy
              ? "Checking available days…"
              : `${booked.size ? "Crossed-out days are fully booked with other moves. " : ""}We do not work on Sundays. Need another day? Call 0452 261 274.`}
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
