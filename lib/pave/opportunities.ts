import type { Answers } from './types';

interface Listing {
  id: string;
  country: 'RW';
  org: string;
  title: string;
  location: string;
  details: string;
  action: 'apply' | 'closed' | 'learn';
  status: string;
  deadline?: string;
  specialist?: string[];
  source: string;
  checked: string;
  required: string[];
  preferred: string[];
  stages?: string[];
}

export const listings: Listing[] = [
  {
    id: 'bridge-volunteer',
    country: 'RW',
    org: 'Bridge2Charity',
    title: 'Volunteer with primary schools',
    location: 'Kigali',
    status: 'February to April · Rolling applications',
    action: 'apply',
    details: 'Help run English sessions or coordinate school visits. Volunteers commit to three or six months.',
    source: 'https://www.bridge2charity.org/volunteer',
    checked: '2026-12-23',
    required: ['English', 'Google Docs', 'Google Sheets', 'Google Forms', 'WhatsApp'],
    preferred: ['Kinyarwanda'],
  },
  {
    id: 'nar-internship',
    country: 'RW',
    org: 'Never Again Rwanda',
    title: 'Peacebuilding internship programme',
    location: 'Rwanda',
    status: 'No open roles right now · Paid internships',
    action: 'closed',
    details: 'For students and recent graduates in peace studies, communications or related fields. Full time for three to six months. Check for the next intake.',
    source: 'https://neveragainrwanda.org/careers',
    checked: '2026-12-23',
    required: ['English', 'Computer basics', 'Research', 'Communication'],
    preferred: ['Kinyarwanda', 'French'],
    stages: ['in-tertiary', 'graduated-searching'],
  },
  {
    id: 'medx-nurse', country: 'RW', org: 'MED-X Imaging Medical Center',
    title: 'Nurse', location: 'Kicukiro, Kigali',
    status: 'Full time', action: 'apply', deadline: '2027-01-08',
    details: 'Requires an A0 or A1 in nursing or midwifery, a current NCNM licence and three years of clinical nursing experience.',
    source: 'https://www.jobinrwanda.com/job/nurse-6', checked: '2026-12-23',
    required: ['Nursing', 'Patient records', 'English', 'Kinyarwanda', 'Communication', 'Computer basics'],
    specialist: ['Nursing', 'Patient records'], preferred: ['French'],
    stages: ['graduated-searching', 'working-switching'],
  },
  {
    id: 'rtb-welding', country: 'RW', org: 'Rwanda TVET Board',
    title: 'Arc welding for mechanical fitters', location: 'Online',
    status: 'Level 3 training module', action: 'learn',
    details: 'Study the drawings and safety checks in the module. Practise in a workshop with an instructor.',
    source: 'https://www.elearning.rtb.gov.rw/course/view.php?id=492', checked: '2026-12-23',
    required: ['Welding', 'Workshop safety', 'Measuring and marking'], preferred: [],
  },
  {
    id: 'sambora-kitchen', country: 'RW', org: 'Sambora Kinigi Lodge',
    title: 'Kitchen assistant', location: 'Musanze',
    status: 'Hospitality', action: 'apply', deadline: '2027-01-23',
    details: 'Requires culinary training and experience in a high-end restaurant or luxury lodge. You’ll help lead the kitchen team.',
    source: 'https://www.jobinrwanda.com/job/kitchen-assistant-1', checked: '2026-12-23',
    required: ['Cooking', 'Food safety', 'Organisation', 'Communication'],
    specialist: ['Cooking', 'Food safety'], preferred: [],
  },
  {
    id: 'ughe-comms', country: 'RW', org: 'University of Global Health Equity',
    title: 'Communications and MedEdAfrica intern', location: 'Kigali or remote',
    status: 'Internship', action: 'apply', deadline: '2027-01-21',
    details: 'For postgraduates or people who graduated in the last two years in communications or a related field. Bring an example of design, photography or video editing.',
    source: 'https://www.jobinrwanda.com/job/communications-and-mededafrica-intern', checked: '2026-12-23',
    required: ['Social media', 'English', 'Organisation', 'Computer basics'],
    specialist: ['Social media', 'Canva', 'Photography', 'Video editing'],
    preferred: ['Canva', 'Photography', 'Video editing', 'French'],
    stages: ['in-tertiary', 'graduated-searching'],
  },
  {
    id: 'ughe-research', country: 'RW', org: 'University of Global Health Equity',
    title: 'Research and MedEdAfrica intern', location: 'Kigali or remote',
    status: 'Internship', action: 'apply', deadline: '2027-01-18',
    details: 'For health postgraduates or people who graduated in the last two years in a related field. Research experience is required.',
    source: 'https://www.jobinrwanda.com/job/research-and-mededafrica-intern', checked: '2026-12-23',
    required: ['Research', 'Data analysis', 'English'], preferred: ['Research ethics'],
    specialist: ['Data analysis', 'Research ethics'],
    stages: ['in-tertiary', 'graduated-searching'],
  },
];

export function checkedDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { timeZone:'UTC', day:'numeric', month:'short', year:'numeric' });
}

export const skillOptions = [...new Set(listings.flatMap(item => [...item.required, ...item.preferred]))];

type Profile = { skills: string[]; answers?: Answers | null };

function normalize(skill: string) {
  return skill.toLowerCase().trim().replace(/\s+/g, ' ');
}

// SkillSync's required/preferred coverage and required-only gaps. Match whole
// skills so a shared substring never counts as experience.
export function opportunitiesFor(profile: Profile | null, id?: string, index = listings, now = Date.now()) {
  if (!profile) return { error: 'Finish the assessment first.' } as const;
  const skills = new Set(profile.skills.map(normalize));
  const has = (skill: string) => skills.has(normalize(skill));
  const stage = profile.answers?.stage?.[0];
  const today = new Date(now + 2 * 3600000).toISOString().slice(0, 10); // Kigali, UTC+2
  const local = index.filter(item => item.country === 'RW' && item.required.length &&
    (!item.deadline || item.deadline >= today) &&
    (!stage || !item.stages || item.stages.includes(stage)));
  const matches = local.flatMap(item => {
    if (id !== undefined && item.id !== id) return [];
    const required = item.required.filter(has);
    const preferred = item.preferred.filter(has);
    if (required.length < 2 || (item.specialist && !item.specialist.some(has))) return [];
    const coverage = required.length / item.required.length;
    const rank = item.preferred.length
      ? 0.75 * coverage + 0.25 * preferred.length / item.preferred.length : coverage;
    return [{ ...item, matched: [...required, ...preferred], gaps: item.required.filter(skill => !has(skill)), rank }];
  }).sort((a, b) => Number(a.action === 'closed') - Number(b.action === 'closed') || b.rank - a.rank)
    .map(({rank, ...match}) => match);
  return { limited: local.length < 10, matches };
}

export type OpportunityMatch = NonNullable<ReturnType<typeof opportunitiesFor>['matches']>[number];
