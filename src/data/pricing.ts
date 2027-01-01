/**
 * Prices shown to customers: hourly rates, call-out fee zones and the estimate
 * shown after the quote form. All figures exclude GST.
 *
 * Call-out zones are measured from the depot in Mermaid Beach to whichever of the
 * two suburbs is further away. When a truck is based somewhere else, the suburb
 * lists below are what has to change.
 */
export const RATE_LOCAL = 160;
export const RATE_LARGE = 210;

export type CallOutZone = {
  id: "near" | "mid" | "brisbane" | "far";
  fee: number;
  label: string;
  /** Lower-case suburb or town names. */
  suburbs: string[];
};

export const CALL_OUT_ZONES: CallOutZone[] = [
  {
    id: "near",
    fee: 75,
    label: "Central and southern Gold Coast",
    suburbs: [
      "mermaid beach", "mermaid waters", "mermaid", "nobby beach", "nobbys beach", "broadbeach",
      "broadbeach waters", "surfers paradise", "surfers", "main beach", "bundall", "chevron island",
      "isle of capri", "paradise waters", "benowa", "ashmore", "molendinar", "southport", "labrador",
      "biggera waters", "bigger waters", "runaway bay", "arundel", "parkwood", "coombabah", "hollywell",
      "paradise point", "helensvale", "nerang", "highland park", "gilston", "maudsland", "gaven", "pacific pines",
      "carrara", "worongary", "tallai", "merrimac", "clear island waters", "robina", "varsity lakes",
      "mudgeeraba", "bonogin", "reedy creek", "miami", "burleigh heads", "burleigh waters",
      "west burleigh", "burleigh", "tallebudgera", "palm beach", "elanora", "currumbin",
      "currumbin waters", "currumbin valley", "tugun", "bilinga", "coolangatta", "kirra",
    ],
  },
  {
    id: "mid",
    fee: 99,
    label: "Northern Gold Coast, Tweed and Logan",
    suburbs: [
      "hope island", "sanctuary cove", "beechmont", "oxenford", "studio village", "coomera", "upper coomera", "pimpama", "ormeau",
      "ormeau hills", "jacobs well", "mount nathan", "advancetown", "tamborine mountain",
      "tweed heads", "tweed heads south", "tweed heads west", "banora point", "terranora", "chinderah",
      "kingscliff", "casuarina", "cabarita beach", "cabarita", "bogangar", "pottsville", "murwillumbah",
      "logan", "logan central", "yatala", "stapylton", "beenleigh", "mount warren park", "eagleby",
      "windaroo", "bahrs scrub", "holmview", "waterford", "yarrabilba", "loganholme", "loganlea",
      "shailer park", "tanah merah", "daisy hill", "springwood", "rochedale south", "slacks creek",
      "underwood", "woodridge", "kingston", "marsden", "crestmead", "browns plains", "regents park",
      "logan reserve", "logan village", "park ridge", "hillcrest", "forestdale", "heritage park",
    ],
  },
  {
    id: "brisbane",
    fee: 129,
    label: "Brisbane, Redlands, Ipswich and Byron Bay",
    suburbs: [
      "brisbane", "brisbane city", "brisbane cbd", "south brisbane", "west end", "highgate hill",
      "kangaroo point", "woolloongabba", "east brisbane", "dutton park", "fairfield", "annerley",
      "annerly", "yeronga", "yeerongpilly", "tennyson", "moorooka", "rocklea", "salisbury", "archerfield",
      "coopers plains", "acacia ridge", "sunnybank", "sunnybank hills", "runcorn", "eight mile plains",
      "calamvale", "algester", "parkinson", "stretton", "kuraby", "robertson", "macgregor", "wishart",
      "mansfield", "mount gravatt", "upper mount gravatt", "mount gravatt east", "holland park",
      "tarragindi", "greenslopes", "stones corner", "coorparoo", "camp hill", "carina", "carina heights",
      "carindale", "belmont", "chandler", "rochedale", "cannon hill", "morningside", "norman park",
      "hawthorne", "balmoral", "bulimba", "murarrie", "tingalpa", "hemmant", "wynnum", "wynnum west",
      "manly", "manly west", "lota", "fortitude valley", "new farm", "teneriffe", "newstead",
      "bowen hills", "spring hill", "petrie terrace", "petrie", "paddington", "milton", "auchenflower", "toowong",
      "taringa", "st lucia", "indooroopilly", "chapel hill", "kenmore", "fig tree pocket", "brookfield",
      "pullenvale", "moggill", "bellbowrie", "sherwood", "corinda", "graceville", "chelmer", "oxley",
      "darra", "inala", "richlands", "forest lake", "doolandella", "durack", "jindalee",
      "mount ommaney", "middle park", "riverhills", "westlake", "sinnamon park", "seventeen mile rocks",
      "herston", "kelvin grove", "red hill", "ashgrove", "bardon", "the gap", "windsor", "lutwyche",
      "wooloowin", "albion", "ascot", "hamilton", "hendra", "clayfield", "nundah", "wavell heights",
      "kedron", "gordon park", "grange", "newmarket", "alderley", "enoggera", "gaythorne", "mitchelton",
      "keperra", "arana hills", "ferny grove", "ferny hills", "everton park", "everton hills",
      "mcdowall", "stafford", "stafford heights", "chermside", "chermside west", "aspley", "geebung",
      "zillmere", "boondall", "virginia", "banyo", "northgate", "nudgee", "taigum", "fitzgibbon",
      "carseldine", "bracken ridge", "bald hills", "bridgeman downs", "albany creek", "eatons hill",
      "strathpine", "bray park", "kallangur", "murrumba downs", "sandgate", "brighton", "shorncliffe", "deagon", "redcliffe", "clontarf",
      "margate", "scarborough", "kippa-ring", "north lakes", "mango hill", "griffin",
      "cleveland", "capalaba", "alexandra hills", "wellington point", "ormiston", "birkdale",
      "thornlands", "thorneside", "victoria point", "redland bay", "mount cotton", "sheldon",
      "ipswich", "springfield", "springfield lakes", "spring mountain", "augustine heights", "brookwater",
      "camira", "goodna", "redbank", "redbank plains", "bellbird park", "ripley",
      "byron bay", "byron", "suffolk park", "bangalow", "mullumbimby", "ocean shores", "brunswick heads",
    ],
  },
  {
    id: "far",
    fee: 239,
    label: "Ballina, Toowoomba and the Sunshine Coast",
    suburbs: [
      "ballina", "east ballina", "lennox head", "lismore", "toowoomba", "sunshine coast", "nambour",
      "caloundra", "maroochydore", "mooloolaba", "buderim", "noosa", "noosa heads", "coolum", "coolum beach",
    ],
  },
];

export const CALL_OUT_MIN = CALL_OUT_ZONES[0].fee;

export const incGst = (n: number) => Math.round(n * 1.1 * 100) / 100;
export const money = (n: number) => (n % 1 === 0 ? `$${n}` : `$${n.toFixed(2)}`);

/**
 * Zone for free-text such as "Greenslopes, Brisbane" or "20 Smith St Southport 4215".
 * The longest matching name wins ("South Brisbane" over "Brisbane"). Returns null when
 * nothing matches; callers must then say the fee is still to be confirmed.
 */
export function callOutZoneFor(place: string): CallOutZone | null {
  const hay = ` ${place.toLowerCase().replace(/\bmt\b/g, "mount").replace(/[^a-z-]+/g, " ").trim()} `;
  let best: { zone: CallOutZone; length: number } | null = null;
  for (const zone of CALL_OUT_ZONES) {
    for (const name of zone.suburbs) {
      if (hay.includes(` ${name} `) && name.length > (best?.length ?? 0)) {
        best = { zone, length: name.length };
      }
    }
  }
  return best?.zone ?? null;
}

/** Fee for the further of the two places, or null if either is not recognised. */
export function callOutFee(origin: string, destination: string): number | null {
  const a = callOutZoneFor(origin);
  const b = callOutZoneFor(destination);
  return a && b ? Math.max(a.fee, b.fee) : null;
}

export const TRUCKS = [
  { id: "small", name: "4.5 ton truck", volume: 21, hourly: RATE_LOCAL },
  { id: "big", name: "8.2 ton truck", volume: 32, hourly: RATE_LARGE },
] as const;

const isOffice = (service: string, size: string) =>
  service === "office" || (service !== "single" && /office/i.test(size));

/** Small jobs (single items, studios, 1 bedroom) are offered the 4.5 ton truck only; bigger ones, both. */
export const trucksFor = (service: string, size: string) =>
  TRUCKS.filter(
    (t) =>
      t.id === "small" ||
      isOffice(service, size) ||
      (service !== "single" && !/^(studio|1)/i.test(size.trim())),
  );

/** 2 hours for studio to 2-bedroom moves inside the nearest zone, 3 hours otherwise. */
export function minHoursFor(size: string, callOut: number | null): number {
  const big = /^([3-9]|4\+)/.test(size.trim());
  return !big && callOut === CALL_OUT_MIN ? 2 : 3;
}

export type Estimate = {
  /** True when the customer can book it online: house moves only. */
  hourly: boolean;
  /** Trucks to quote by the hour; empty when a person has to price the job (packing, pianos). */
  trucks: { id: string; name: string; volume: number; hourly: number }[];
  /** Call-out fee, or null when it still has to be confirmed. */
  callOut: number | null;
  minHours: number;
};

export function estimateFor(input: {
  service: string;
  size: string;
  origin: string;
  destination: string;
}): Estimate {
  const callOut = callOutFee(input.origin, input.destination);
  const hourly = ["local", "large"].includes(input.service) && !/office/i.test(input.size);
  const { service, size } = input;
  const priced = ["local", "large", "single", "office"].includes(service);
  return {
    hourly,
    callOut,
    trucks: priced ? trucksFor(service, size).map((t) => ({ ...t })) : [],
    minHours: isOffice(service, size) ? 3 : minHoursFor(service === "single" ? "" : size, callOut),
  };
}
