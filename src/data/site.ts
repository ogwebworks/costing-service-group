// Facts from docs/content/site-copy.md — the only place page components read firm facts from.
import variances from './variances.json';
import { deviationPct } from '../lib/format';

export const firm = {
  name: 'Costing Services Group',
  legalName: 'Costing Services Group, Inc.',
  founded: 1979,
  projects: '8,000+',
  clients: '750+',
  awardTeams: 50,
  agencies: 21,
  phone: '404.815.9555',
  phoneHref: 'tel:+14048159555',
  email: 'info@costingservicesgroup.com',
  address: ['1270 W. Peachtree Street NW, Suite 3', 'Atlanta, GA 30309'],
  mapHref: 'https://maps.google.com/?q=1270+W+Peachtree+St+NW+Suite+3+Atlanta+GA+30309',
  hours: [
    ['Mon–Thu', '8:00 am – 6:00 pm'],
    ['Friday', '8:00 am – noon'],
  ],
};

export const ledger = variances.rows.map((r) => {
  const dev = deviationPct(r.estimate, r.bid);
  return { ...r, deviation: dev, abs: Math.abs(dev) };
});

const sortedAbs = ledger.map((r) => r.abs).sort((a, b) => a - b);
const mid = sortedAbs.length / 2;
export const ledgerSummary = {
  count: ledger.length,
  median: sortedAbs.length % 2 ? sortedAbs[Math.floor(mid)] : (sortedAbs[mid - 1] + sortedAbs[mid]) / 2,
  min: sortedAbs[0],
  max: sortedAbs[sortedAbs.length - 1],
  over: ledger.filter((r) => r.deviation > 0).length,
  under: ledger.filter((r) => r.deviation < 0).length,
};

export const process = [
  { verb: 'Collaborate', text: 'We work with your design team until the scope and design intent are clear.' },
  { verb: 'Utilize', text: 'We price it against current market conditions and decades of comparable projects.' },
  { verb: 'Provide', text: 'You get life-cycle costs, trade-off studies and savings ideas while choices are still cheap.' },
  { verb: 'Deliver', text: 'A detailed, component-based cost report your whole team can read and manage to.' },
];

export const services = [
  'Estimating',
  'Cost control & budget monitoring',
  'Scheduling',
  'Cost planning & budgeting',
  'Cost-to-complete & change order evaluation',
  'Value analysis & value engineering',
  'Cost reconciliation',
  'Expert witness',
  'Construction loan management',
  'Building inspection & evaluation',
];

export const sectors = [
  { name: 'Arts', keep: 'bottom', file: 'arts.jpg' },
  { name: 'Aviation', keep: 'bottom', file: 'aviation.jpg' },
  { name: 'Corporate', keep: 'top', file: 'corporate.jpg' },
  { name: 'Government', keep: 'top', file: 'government.jpg' },
  { name: 'Healthcare', keep: 'top', file: 'healthcare.jpg' },
  { name: 'Higher education', keep: 'top', file: 'higher-education.jpg' },
  { name: 'K-12', keep: 'bottom', file: 'k-12.jpg' },
  { name: 'Transportation', keep: 'bottom', file: 'transportation.jpg' },
  { name: 'Sustainable & LEED', keep: 'top', file: 'leed.jpg' },
  { name: 'Parks & recreation', keep: 'top', file: 'parks-rec.jpg' },
  { name: 'Public safety', keep: 'top', file: 'public-safety.jpg' },
  { name: 'Stadiums', keep: 'top', file: 'stadiums.jpg' },
];

// `keep`: the CSG sector photos have their name burned into one edge; the drawer crops to
// 2.3:1 anchored on the opposite edge so the label falls outside the frame.

// Featured projects: only facts we have. Porsche details come from the live project page.
export const featured = {
  lead: {
    name: 'Porsche Cars North America headquarters',
    file: 'porsche-na-hq.jpg',
    alt: 'Porsche Cars North America headquarters, Atlanta',
    facts: [
      ['Location', 'Atlanta, GA'],
      ['Client', 'HOK'],
      ['Category', 'New construction'],
      ['Program', 'Offices, training center, customer driving experience'],
      ['Size', '200,000 SF on 26 acres'],
      ['Estimated value', '$15.5M'],
    ],
  },
  more: [
    { name: 'Grady perioperative & hybrid OR', place: 'Atlanta, GA', sector: 'Healthcare', file: 'grady-hybrid-or.jpg', alt: 'Grady Memorial Hospital, Atlanta', credit: 'Photo: Erik Meadows Photography' },
    { name: 'Georgia State University School of Law', place: 'Atlanta, GA', sector: 'Higher education', file: 'gsu-law.jpg', alt: 'Georgia State University School of Law, Atlanta' },
    { name: 'The Lucas Theatre for the Arts', place: 'Savannah, GA', sector: 'Arts', file: 'lucas-theatre.jpg', alt: 'The Lucas Theatre for the Arts, Savannah' },
  ],
};

export const quote = {
  text: 'The estimate came in at a 1% difference on a recent project. I don’t know how I can get better than that.',
  mark: '1% difference',
  name: 'Chris Duncan',
  role: 'Senior Project Manager & Associate Principal',
  org: 'Clark Nexsen',
};
