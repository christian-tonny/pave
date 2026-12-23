import type { Answers } from './types';

interface Listing {
  id: string;
  country: 'RW';
  org: string;
  title: string;
  location: string;
  details: string;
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
    details: 'For students and recent graduates in peace studies, communications or related fields. Full time for three to six months. Check for the next intake.',
    source: 'https://neveragainrwanda.org/careers',
    checked: '2026-12-23',
    required: ['English', 'Computer basics', 'Research', 'Communication'],
    preferred: ['Kinyarwanda', 'French'],
    stages: ['in-tertiary', 'graduated-searching'],
  },
];

export const skillOptions = [...new Set(listings.flatMap(item => [...item.required, ...item.preferred]))];

type Profile = { skills: string[]; answers?: Answers | null };

function normalize(skill: string) {
  return skill.toLowerCase().trim().replace(/\s+/g, ' ');
}

// SkillSync's required/preferred coverage and required-only gaps. Match whole
// skills so a shared substring never counts as experience.
export function opportunitiesFor(profile: Profile | null, id?: string, index = listings) {
  if (!profile) return { error: 'Finish the assessment first.' } as const;
  const skills = new Set(profile.skills.map(normalize));
  const has = (skill: string) => skills.has(normalize(skill));
  const stage = profile.answers?.stage?.[0];
  const local = index.filter(item => item.country === 'RW' && item.required.length &&
    (!stage || !item.stages || item.stages.includes(stage)));
  const matches = local.flatMap(item => {
    if (id !== undefined && item.id !== id) return [];
    const required = item.required.filter(has);
    const preferred = item.preferred.filter(has);
    if (!required.length) return [];
    const coverage = required.length / item.required.length;
    const rank = item.preferred.length
      ? 0.75 * coverage + 0.25 * preferred.length / item.preferred.length : coverage;
    return [{ ...item, matched: [...required, ...preferred], gaps: item.required.filter(skill => !has(skill)), rank }];
  }).sort((a, b) => b.rank - a.rank).map(({rank, ...match}) => match);
  return { limited: local.length < 5, matches };
}

export type OpportunityMatch = NonNullable<ReturnType<typeof opportunitiesFor>['matches']>[number];
