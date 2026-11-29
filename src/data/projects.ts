// Portfolio helpers on top of projects.json (the facts as published by CSG).
import raw from './projects.json';

type Raw = (typeof raw.projects)[number] & { photoCredit?: string; flags?: string[] };

export type Project = Raw & {
  group: string;
  sizeLabel: string;
  valueLabel: string;
  flagged: boolean;
  href: string;
};

/** Filter groups for the index. Every project belongs to exactly one. */
export const groups = [
  'Higher education',
  'Corporate & commercial',
  'Civic & public safety',
  'Parks & recreation',
  'Aviation & transit',
  'Arts & culture',
  'K-12',
  'Healthcare',
] as const;

const groupOf: Record<string, (typeof groups)[number]> = {
  '1507': 'K-12',
  '1509': 'Higher education',
  'alderman-road-student-housing': 'Higher education',
  'atlanta-beltline-east-side-trail': 'Parks & recreation',
  'atlanta-botanical-gardens-southern-seasons-garden': 'Parks & recreation',
  'binghamton-intermodal': 'Aviation & transit',
  'buckhead-crossing-shopping-center': 'Corporate & commercial',
  'chatham-city-welcome-center': 'Civic & public safety',
  'christopher-newport-university': 'Higher education',
  'cumming-aquatic-center': 'Parks & recreation',
  'decatur-fire-station-number-2': 'Civic & public safety',
  'dekalb-county-animal-shelter': 'Civic & public safety',
  'dekalb-county-south-precinct': 'Civic & public safety',
  'delta-airport-international-center': 'Aviation & transit',
  'delta-sky-club-patio': 'Aviation & transit',
  'georgia-institute-of-technology-engineered-bio-systems-building': 'Higher education',
  'georgia-state-university-school-of-law': 'Higher education',
  'grady-perioperative-and-hybrid-operating-room': 'Healthcare',
  'historic-oakland-cemetery': 'Parks & recreation',
  'jackson-health-care': 'Corporate & commercial',
  'miller-grove-middle-school': 'K-12',
  'milton-library': 'Civic & public safety',
  'navy-federal-credit-union-corporate-master-plan': 'Corporate & commercial',
  'porsche-cars-north-america-headquarters': 'Corporate & commercial',
  'shakespeares-tavern': 'Arts & culture',
  'the-lucas-theatre-for-the-arts': 'Arts & culture',
  'ups-it-campus': 'Corporate & commercial',
};

// Strongest photographs first; projects whose figures need confirming last.
const order = [
  'porsche-cars-north-america-headquarters', '1509', 'georgia-institute-of-technology-engineered-bio-systems-building',
  'georgia-state-university-school-of-law', 'jackson-health-care', 'alderman-road-student-housing', 'binghamton-intermodal',
  '1507', 'the-lucas-theatre-for-the-arts', 'ups-it-campus', 'navy-federal-credit-union-corporate-master-plan',
  'christopher-newport-university', 'cumming-aquatic-center', 'delta-sky-club-patio', 'delta-airport-international-center',
  'historic-oakland-cemetery', 'atlanta-beltline-east-side-trail', 'decatur-fire-station-number-2',
  'dekalb-county-south-precinct', 'dekalb-county-animal-shelter', 'chatham-city-welcome-center',
  'buckhead-crossing-shopping-center', 'grady-perioperative-and-hybrid-operating-room', 'miller-grove-middle-school',
  'milton-library', 'atlanta-botanical-gardens-southern-seasons-garden', 'shakespeares-tavern',
];

const sizeLabel = (s: string) =>
  s.replace(' 26-acre headquarters', ' on 26 acres').replace(/(\d) Miles\b/, '$1 miles');
const valueLabel = (v: string) => v.replace(/\s+M$/, 'M');

const bySlug = new Map((raw.projects as Raw[]).map((p) => [p.slug, p]));
if (order.length !== bySlug.size || order.some((s) => !bySlug.has(s) || !groupOf[s])) {
  throw new Error('src/data/projects.ts: order/groupOf must list every project in projects.json exactly once');
}

export const projects: Project[] = order.map((slug) => {
  const p = bySlug.get(slug)!;
  return {
    ...p,
    group: groupOf[slug],
    sizeLabel: sizeLabel(p.size),
    valueLabel: valueLabel(p.estimatedValue),
    flagged: !!p.flags?.length,
    href: `/projects/${slug}/`,
  };
});

export const groupCounts = groups.map((g) => ({ name: g, count: projects.filter((p) => p.group === g).length }));

/** The previous and next project in the index order (wrapping around). */
export function neighbours(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  const n = projects.length;
  return { prev: projects[(i - 1 + n) % n], next: projects[(i + 1) % n] };
}
