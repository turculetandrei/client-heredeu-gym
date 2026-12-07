// Single source of truth for brand content, in Romanian and English. Every fact is sourced in /research.md.
// Unknown values are written as "[PLACEHOLDER: …]" and rendered as a visible marker on the site.
// Quotes and reviews stay verbatim in their original language and are never translated as if they were said that way.

export type Lang = "ro" | "en";
export const LANGS: Lang[] = ["ro", "en"];

type T = { ro: string; en: string };
const t = (ro: string, en: string): T => ({ ro, en });

/** Deeply replaces every {ro, en} pair with the string for `lang`. */
type Resolve<X> = X extends T
  ? string
  : X extends readonly (infer U)[]
    ? Resolve<U>[]
    : X extends object
      ? { [K in keyof X]: Resolve<X[K]> }
      : X;

function resolve<X>(x: X, lang: Lang): Resolve<X> {
  if (Array.isArray(x)) return x.map((v) => resolve(v, lang)) as Resolve<X>;
  if (x && typeof x === "object") {
    const o = x as Record<string, unknown>;
    const keys = Object.keys(o);
    if (keys.length === 2 && "ro" in o && "en" in o) return o[lang] as Resolve<X>;
    return Object.fromEntries(keys.map((k) => [k, resolve(o[k], lang)])) as Resolve<X>;
  }
  return x as Resolve<X>;
}


export type LocationSlug = "gold-gym" | "gold-gym-two" | "gold-gym-three";

const PHOTO_ONE = [
  {
    src: "/photos/one-hall-overview.webp",
    alt: t(
      "Sala Heredeu Gold Gym din Ioșia, vedere de sus: zeci de aparate negre pe pardoseală deschisă la culoare",
      "Heredeu Gold Gym in Ioșia from above: dozens of black machines on a light floor",
    ),
  },
  {
    src: "/photos/one-cardio-line.webp",
    alt: t("Rândul de benzi de alergare din fața sălii mari, cu postere de sportivi pe pereți", "The treadmill line at the front of the main hall, athlete posters on the walls"),
  },
  {
    src: "/photos/one-machines.webp",
    alt: t("Aparate de forță aliniate într-o hală industrială luminată cu linii LED", "Strength machines lined up in an industrial hall lit by LED strips"),
  },
];

const PHOTO_TWO = [
  {
    src: "/photos/two-corridor.webp",
    alt: t("Gold Gym Two: rânduri de aparate de forță de-a lungul sălii lungi, sub tavanul casetat", "Gold Gym Two: rows of strength machines down the long hall, under the tiled ceiling"),
  },
  {
    src: "/photos/two-strength-floor.webp",
    alt: t("Gold Gym Two: zona funcțională cu ski-erg, air bike și benzi de alergare", "Gold Gym Two: the functional zone with ski-ergs, air bikes and treadmills"),
  },
  {
    src: "/photos/two-machines.webp",
    alt: t("Gold Gym Two: aparate cu plăci și cabluri, cu motto-ul sălii pe perete", "Gold Gym Two: plate-loaded and cable machines, the gym's motto on the wall"),
  },
];

const PHOTO_THREE = [
  {
    src: "/photos/three-floor.webp",
    alt: t("Gold Gym Three: aparate Newtech negre, panouri hexagonale, tavan negru cu grinzi galbene și lumini liniare", "Gold Gym Three: black Newtech machines, hexagonal screens, black ceiling with yellow beams and linear lights"),
  },
  {
    src: "/photos/three-hack-squat.webp",
    alt: t("Remus Heredeu la hack squat în Gold Gym Three, sub lumini LED pătrate", "Remus Heredeu on the hack squat in Gold Gym Three, under square LED frames"),
  },
];

const RAW_LOCATIONS = [
  {
    slug: "gold-gym" as LocationSlug,
    name: "Heredeu Gold Gym",
    short: "Gold Gym",
    nickname: t("Originalul", "The Original"),
    district: "Ioșia",
    tagline: t("Sala de unde a pornit totul.", "Where it all started."),
    intro: t(
      "Am pornit în Ioșia în 2014, cu aparate aduse din SUA. Din aprilie 2025 suntem în hala mare de pe Beothy Odön 5: cea mai mare sală din Oradea, spun membrii.",
      "We started in Ioșia in 2014, with machines shipped from the USA. Since April 2025 we're in the big hall on Beothy Odön 5: the biggest gym in Oradea, members say.",
    ),
    accent: "#C9A24B",
    accentDeep: "#7A5C22",
    address: "Strada Beothy Odön 5, Oradea",
    postal: "410191" as string | undefined,
    openedYear: 2014,
    phone: "0359 432 833",
    phoneHref: "+40359432833",
    rating: { value: "4,8", count: "~370" },
    geo: { lat: 47.0647, lng: 21.8977 },
    mapPos: { x: 24, y: 30 },
    photos: PHOTO_ONE,
    facts: [
      { k: t("Din", "Since"), v: t("2014", "2014") },
      { k: t("Hala ONE", "ONE hall"), v: t("13.04.2025", "13.04.2025") },
      { k: t("Parcare", "Parking"), v: t("Proprie", "Private") },
      { k: t("Google", "Google"), v: t("4,8 ★", "4.8 ★") },
    ],
    zones: [
      { title: t("Forță", "Strength"), body: t("Aparate pentru fiecare grupă, din mai multe unghiuri. Membrii zic că nu lipsește niciunul.", "Machines for every muscle group, from several angles. Members say nothing is missing.") },
      { title: t("Greutăți libere", "Free weights"), body: t("Zonă de greutăți pentru culturiști și sportivi de performanță. Aici se pregătesc lotul și competițiile.", "A free-weight area for bodybuilders and competitive athletes. This is where competition prep happens.") },
      { title: t("Cardio", "Cardio"), body: t("Linie lungă de benzi și biciclete, cu vedere spre toată sala.", "A long line of treadmills and bikes, looking out over the whole hall.") },
      { title: t("Bar sportiv", "Sports bar"), body: t("Proteine, apă, cafea. Bine aprovizionat, după recenzii.", "Protein, water, coffee. Well stocked, according to reviews.") },
    ],
    amenities: [t("Parcare proprie", "Private parking"), t("Saună", "Sauna"), t("Dușuri", "Showers"), t("Vestiare", "Lockers"), t("Wi-Fi", "Wi-Fi"), t("Aer condiționat", "Air conditioning"), t("Bar sportiv", "Sports bar"), t("Antrenor personal", "Personal trainer")],
    brands: "Hoist · Atlantis · Nautilus · Prime",
    verify: t("Adresa apare și ca Str. Constantin Brâncoveanu 12/16 în surse mai vechi.", "Older sources list the address as Str. Constantin Brâncoveanu 12/16."),
    parking: t("Parcare proprie la sală.", "The gym has its own car park."),
  },
  {
    slug: "gold-gym-two" as LocationSlug,
    name: "Heredeu Gold Gym Two",
    short: "Gold Gym Two",
    nickname: t("Coridorul", "The Corridor"),
    district: "Decebal",
    tagline: t("Lung, curat, fără așteptare.", "Long, clean, no waiting."),
    intro: t(
      "Decebal, mai 2021. Am deschis-o în pandemie, într-un fost supermarket. Aproximativ 800 m² pe un singur ax: intri și vezi tot antrenamentul în fața ta.",
      "Decebal, May 2021. We opened it mid-pandemic, inside a former supermarket. About 800 m² on a single axis: walk in and the whole workout is in front of you.",
    ),
    accent: "#B8925A",
    accentDeep: "#6B4E28",
    address: "Strada Menumorut 9, Oradea",
    postal: undefined as string | undefined,
    openedYear: 2021,
    phone: "0747 502 924",
    phoneHref: "+40747502924",
    rating: { value: "4,7", count: "~77" },
    geo: { lat: 47.0428, lng: 21.9262 },
    mapPos: { x: 58, y: 62 },
    photos: PHOTO_TWO,
    facts: [
      { k: t("Deschisă", "Opened"), v: t("2021", "2021") },
      { k: t("Suprafață", "Floor area"), v: t("~800 m²", "~800 m²") },
      { k: t("Zonă", "District"), v: t("Decebal", "Decebal") },
      { k: t("Google", "Google"), v: t("4,7 ★", "4.7 ★") },
    ],
    zones: [
      { title: t("Axul", "The axis"), body: t("Un coridor lung, organizat pe grupe musculare. Mergi înainte, nu în cerc.", "One long corridor, laid out by muscle group. You move forward, not in circles.") },
      { title: t("Aparate noi", "New machines"), body: t("Echipamente relativ noi, întreținute. Toate grupele acoperite.", "Fairly new, well-kept equipment. Every muscle group covered.") },
      { title: t("Liniște", "Quiet"), body: t("Mai puțin aglomerat. Te antrenezi în ritmul tău.", "Less crowded. Train at your own pace.") },
    ],
    amenities: [t("Dușuri", "Showers"), t("Vestiare", "Lockers"), t("Aer condiționat", "Air conditioning"), t("Antrenor personal", "Personal trainer"), t("Parcare", "Parking"), t("Wi-Fi", "Wi-Fi")],
    brands: "Prime · Hoist",
    verify: t("Număr de telefon preluat din pagina de Facebook. De confirmat.", "Phone number taken from the Facebook page. To be confirmed."),
    parking: t("Parcarea în zonă poate fi aglomerată.", "Street parking nearby can be busy."),
  },
  {
    slug: "gold-gym-three" as LocationSlug,
    name: "Heredeu Gold Gym Three",
    short: "Gold Gym Three",
    nickname: t("Turnul", "The Tower"),
    district: "Decebal–Cantemir",
    tagline: t("Trei niveluri. Fiecare cu misiunea lui.", "Three levels. Each with its own mission."),
    intro: t(
      "Deschisă pe 24 iunie 2026. Trei etaje, fiecare dedicat unor grupe musculare. Totul nou, materiale de top. Cea mai ambițioasă sală pe care am construit-o.",
      "Opened 24 June 2026. Three floors, each dedicated to its own muscle groups. Everything new, top-grade materials. The most ambitious gym we have built.",
    ),
    accent: "#E3CF9E",
    accentDeep: "#8C7A4E",
    address: "Strada Ștefan Luchian 7, Oradea",
    postal: "417498" as string | undefined,
    openedYear: 2026,
    phone: "0744 663 364",
    phoneHref: "+40744663364",
    rating: { value: "4,9", count: "~36" },
    geo: { lat: 47.0411539, lng: 21.9429299 },
    mapPos: { x: 72, y: 68 },
    photos: PHOTO_THREE,
    facts: [
      { k: t("Deschisă", "Opened"), v: t("24.06.2026", "24.06.2026") },
      { k: t("Niveluri", "Levels"), v: t("3", "3") },
      { k: t("Echipament", "Equipment"), v: t("100% nou", "100% new") },
      { k: t("Google", "Google"), v: t("4,9 ★", "4.9 ★") },
    ],
    zones: [
      { title: t("Cardio", "Cardio"), body: t("Zonă de cardio dedicată.", "A dedicated cardio zone.") },
      { title: t("Aparate", "Machines"), body: t("Zonă de aparate de forță, toate noi.", "Strength machines, all brand new.") },
      { title: t("Greutăți libere", "Free weights"), body: t("Gantere, bări, rack-uri.", "Dumbbells, barbells, racks.") },
      { title: t("Funcțional & stretching", "Functional & stretching"), body: t("Spațiu separat pentru mobilitate și antrenament funcțional.", "Separate space for mobility and functional work.") },
    ],
    amenities: [t("Saună / baie turcească", "Sauna / Turkish bath"), t("Spa", "Spa"), t("Snack bar", "Snack bar"), t("Parcare", "Parking"), t("Dușuri", "Showers"), t("Vestiare", "Lockers"), t("Aer condiționat", "Air conditioning"), t("Antrenor personal", "Personal trainer")],
    brands: "Newtech",
    verify: undefined as T | undefined,
    parking: t("Parcare disponibilă.", "Parking available."),
    introLong: t(
      "Fiecare etaj are grupele lui. Nu cauți aparatul, urci la el. Saună, spa și snack bar când ai terminat.",
      "Every floor has its own muscle groups. You don't hunt for the machine, you go up to it. Sauna, spa and snack bar when you're done.",
    ),
  },
];

const RAW = {
  hours: [
    { days: t("Luni – Vineri", "Monday – Friday"), open: "06:00", close: "22:00", dow: [1, 2, 3, 4, 5] },
    { days: t("Sâmbătă", "Saturday"), open: "08:00", close: "20:00", dow: [6] },
    { days: t("Duminică", "Sunday"), open: "10:00", close: "18:00", dow: [0] },
  ],
  locations: RAW_LOCATIONS,
  /** Muscle-group split of Gold Gym Three is an EXAMPLE pending owner confirmation. */
  floors: [
    { level: t("Nivelul 0", "Level 0"), title: t("Picioare & fesieri", "Legs & glutes"), detail: t("Rack-uri, prese, hack squat, aparate pentru fesieri.", "Racks, leg presses, hack squat, glute machines."), demo: true },
    { level: t("Nivelul 1", "Level 1"), title: t("Spate & piept", "Back & chest"), detail: t("Aparate cu plăci, cabluri, bănci, greutăți libere.", "Plate-loaded machines, cables, benches, free weights."), demo: true },
    { level: t("Nivelul 2", "Level 2"), title: t("Umeri, brațe & cardio", "Shoulders, arms & cardio"), detail: t("Aparate izolate, cabluri, linie de cardio.", "Isolation machines, cables, a cardio line."), demo: true },
  ],
  timeline: [
    { year: "2014", title: t("Ioșia", "Ioșia"), body: t("Remus și Roxana Heredeu deschid prima sală. Peste 1.000 m², aparate aduse din SUA.", "Remus and Roxana Heredeu open the first gym. Over 1,000 m², machines shipped from the USA."), gyms: 1 },
    { year: "2021", title: t("Decebal", "Decebal"), body: t("A doua sală, deschisă în pandemie, într-un fost supermarket. ~800 m².", "Gym number two, opened mid-pandemic in a former supermarket. ~800 m²."), gyms: 2 },
    { year: "2025", title: t("ONE", "ONE"), body: t("13 aprilie: grand opening pentru Gold Gym ONE, hala cea mare de pe Beothy Odön 5.", "13 April: grand opening of Gold Gym ONE, the big hall on Beothy Odön 5."), gyms: 2 },
    { year: "2026", title: t("Turnul", "The Tower"), body: t("24 iunie. Gold Gym Three, pe trei niveluri. Cupa Heredeu ajunge la ediția a VI-a.", "24 June. Gold Gym Three, on three levels. The Heredeu Cup reaches its 6th edition."), gyms: 3 },
  ],
  /** Only people publicly confirmed as working at Heredeu, with their own public photos. */
  coaches: [
    {
      name: t("Remus Heredeu", "Remus Heredeu"),
      role: t("Fondator · culturism", "Founder · bodybuilding"),
      gym: "ONE · TWO · THREE",
      note: t("Campion balcanic, multiplu campion național, locul 5 la Europene. În clipurile sălii explică brandurile, zonele și unghiurile aparatelor.", "Balkan champion, multiple national champion, 5th at the Europeans. In the gym's videos he explains the brands, zones and machine angles."),
      photo: { src: "/photos/coach-remus-heredeu.webp", alt: t("Remus Heredeu așezat pe un aparat în sala Gold Gym ONE", "Remus Heredeu seated on a machine in Gold Gym ONE") },
      link: "https://www.tiktok.com/@heredeugoldgym",
    },
    {
      name: t("Barbara Bartos", "Barbara Bartos"),
      role: t("Antrenor personal · recuperare sportivă", "Personal trainer · sports rehab"),
      gym: "ONE",
      note: t("Personal training, coaching online și masaj suedez, cu accent pe recuperare.", "Personal training, online coaching and Swedish massage, with a focus on rehab."),
      photo: { src: "/photos/coach-barbara-bartos.webp", alt: t("Barbara Bartos antrenându-se cu bara în sala Heredeu Gold Gym", "Barbara Bartos training with a barbell at Heredeu Gold Gym") },
      link: "https://www.instagram.com/barbarabartos_/",
    },
    {
      name: t("Paul Boiț", "Paul Boiț"),
      role: t("Antrenor personal · certificat ISSA", "Personal trainer · ISSA certified"),
      gym: "THREE",
      note: t("Antrenamente 1:1 și online, planuri de antrenament și nutriție. Student la Educație Fizică și Sport, Oradea.", "1:1 and online training, workout and nutrition plans. Physical Education & Sport student in Oradea."),
      photo: { src: "/photos/coach-paul-boit.webp", alt: t("Paul Boiț, antrenor personal la Heredeu Gold Gym Three", "Paul Boiț, personal trainer at Heredeu Gold Gym Three") },
      link: "https://www.instagram.com/paulboit__/",
    },
  ],
  /** Real prices, from the brand's own post of 17.09.2026 (Instagram @heredeu.goldgym). */
  prices: {
    gold: 279,
    perGym: {
      "gold-gym": { day: 46, silver: [124, 170, 249] as number[] | null, student: 179, senior: 179 as number | null, aerobic: 199 as number | null },
      "gold-gym-two": { day: 40, silver: [114, 160, 239] as number[] | null, student: 179, senior: 179 as number | null, aerobic: null as number | null },
      "gold-gym-three": { day: 50, silver: null as number[] | null, student: 179, senior: null as number | null, aerobic: null as number | null },
    } as Record<LocationSlug, { day: number; silver: number[] | null; student: number; senior: number | null; aerobic: number | null }>,
    longTerm: [
      { months: 3, off: 10 },
      { months: 6, off: 15 },
      { months: 12, off: 20 },
    ],
    source: "https://www.instagram.com/heredeu.goldgym/p/DdZPc4KDixR/",
  },
};

export function getContent(lang: Lang) {
  const c = resolve(RAW, lang);
  return { ...c, lang };
}
export type Content = ReturnType<typeof getContent>;
export type Location = Content["locations"][number];

export const getLocation = (lang: Lang, slug: string) => getContent(lang).locations.find((l) => l.slug === slug);
export const LOCATION_SLUGS: LocationSlug[] = RAW_LOCATIONS.map((l) => l.slug);

export const QUOTES = {
  founder2014: {
    text: "Este o afacere de familie, iar la sală se pot pregăti atât amatorii cât şi sportivii care doresc să facă performanţă.",
    who: "Remus Heredeu",
    where: t("la deschiderea primei săli, 2014", "at the first gym's opening, 2014"),
    gist: t("", "It's a family business, and both amateurs and athletes chasing performance can train here."),
    src: "https://www.bihon.ro/sport-local/a-fost-inaugurata-sala-heredeu-gold-gym-315160/",
  },
  founder2018: {
    text: "Cine s-a antrenat în tinereţe fie nu s-a lăsat, fie vrea să revină.",
    who: "Remus Heredeu",
    where: t("Bihoreanul, 2018", "Bihoreanul, 2018"),
    gist: t("", "Whoever trained when they were young either never stopped, or wants to come back."),
    src: "https://www.ebihoreanul.ro/stiri/oradea-in-forta-oradea-deschide-topul-oraselor-romanesti-cu-cele-mai-multe-sali-de-fitness-pe-cap-de-locuitor-144887.html",
  },
  paul: {
    text: "Nu trebuie să fii deja în formă ca să începi. Trebuie doar să faci primul pas.",
    who: "Paul Boiț",
    where: t("antrenor personal, Gold Gym Three, 2026", "personal trainer, Gold Gym Three, 2026"),
    gist: t("", "You don't have to be in shape already to start. You just have to take the first step."),
    src: "https://www.instagram.com/paulboit__/p/DeeVXMYIcWv/",
  },
};
export const getQuotes = (lang: Lang) => resolve(QUOTES, lang);

const CITYMAPS = "https://citymaps.ro/sala-de-fitness/bihor/heredeu-gold-gym/";

/** Real public reviews, verbatim, attributed exactly as shown by the source (initials). Never translated. */
export const REVIEWS = [
  { text: "Cea mai mare și dotată sala din tot ce am văzut în realitate sau la tv.", who: "D. P.", gym: "Gold Gym", lang: "ro", src: CITYMAPS },
  { text: "Multă aparatură de calitate care abordează din unghiuri diferite mușchii.", who: "F. D.", gym: "Gold Gym", lang: "ro", src: CITYMAPS },
  { text: "Can find all that you need in this gym. It's very modern and clean.", who: "Aurelian B.", gym: "Gold Gym Two", lang: "en", src: "https://www.firmadeaur.ro/company/heredeu-gold-gym-decebal-2659250" },
  { text: "Tot ce ai nevoie pentru un antrenament. Curătenie, personal amabil, aparate foarte bune.", who: "R. S.", gym: "Gold Gym", lang: "ro", src: CITYMAPS },
  { text: "The best gym in Transilvania", who: "M. A.", gym: "Gold Gym", lang: "en", src: CITYMAPS },
  { text: "Aparate profesionale si diversificate, nu lipseste niciun aparat, foarte spatios.", who: "R. C.", gym: "Gold Gym", lang: "ro", src: CITYMAPS },
  { text: "O locație deosebita unde te poți antrena fără nici o problema datorita aparatelor profesionale și bine întreținute.", who: "Nissa", gym: "Gold Gym", lang: "ro", src: "https://www.firmadeaur.ro/company/heredeu-gold-gym-iosia-1837041" },
  { text: "My second home!", who: "D. M.", gym: "Gold Gym", lang: "en", src: CITYMAPS },
  { text: "I used to go to this gym when i was in Oradea and i highly recommend this place.", who: "M. N.", gym: "Gold Gym", lang: "en", src: CITYMAPS },
  { text: "Super faina sala ! Colectiv meserias ! Recomand", who: "A. S.", gym: "Gold Gym", lang: "ro", src: CITYMAPS },
];

export const SITE = {
  url: "https://heredeugoldgym.ro", // [PLACEHOLDER] domain
  facebook: "https://www.facebook.com/Heredeu-Gold-Gym-269449103204952/",
  instagram: "https://www.instagram.com/heredeugoldgymtwo/",
  youtube: "https://www.youtube.com/@HeredeuGoldGym",
};

/** Path for a page in a given language: Romanian is unprefixed, English lives under /en. */
export const pathFor = (lang: Lang, path: string) => (lang === "en" ? (path === "/" ? "/en" : `/en${path}`) : path);
