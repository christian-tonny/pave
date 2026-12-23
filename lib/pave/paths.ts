import type { CareerPath } from './types';

/**
 * The Pave path catalogue.
 *
 * Twelve paths that exist in Rwanda today, each with more than one way in — a
 * degree, a polytechnic diploma, a short certified course, or learning on the job.
 * A path only belongs here if someone can start it this year and be paid for it.
 */
export const PATHS: CareerPath[] = [
  {
    id: 'software',
    title: 'Software and product engineering',
    tagline: 'Build the systems Rwandan institutions and businesses run on.',
    dayToDay:
      'You spend most of the day reading and writing code, breaking a problem into pieces small enough to solve, and testing whether what you built survives real users.',
    traits: { analyse: 3, build: 3, create: 1 },
    favouredTracks: ['mpc', 'mcb', 'tvet', 'meg'],
    needsComputer: true,
    fieldwork: false,
    places: ['kigali', 'secondary-city', 'remote-abroad', 'anywhere-rwanda'],
    motives: ['keep-learning', 'steady-income', 'respected-skill', 'build-my-own'],
    risk: ['salaried', 'job-plus-side', 'own-thing'],
    today: 'Sketch one screen that would make a school task easier.',
    resources: [
      { label: 'kLab workshops', source: 'https://klab.rw/', checked: '2026-12-23' },
      { label: 'Irembo careers', source: 'https://irembo.com/careers/', checked: '2026-12-23' },
    ],
    routes: [
      {
        kind: 'degree',
        label: 'Computer science or software engineering degree',
        duration: '3–4 years',
        programmes: ['ur-software-engineering', 'alu-software-engineering', 'auca-it', 'ur-information-systems'],
        reality:
          'The widest door, and the one employers and scholarships recognise. It is also the slowest, and the degree alone will not get you hired — projects will.',
      },
      {
        kind: 'diploma',
        label: 'IT or networking diploma at a polytechnic',
        duration: '2 years',
        programmes: ['iprc-kigali-it', 'iprc-tumba-ict', 'rca-ict'],
        reality:
          'Cheaper, more practical, and taken seriously by Rwandan employers for junior roles. You can top it up with a degree later.',
      },
      {
        kind: 'short',
        label: 'Intensive software programme while you keep earning',
        duration: '6–12 months, part time',
        programmes: ['alx-software', 'klab-mentorship'],
        reality:
          'No degree required, but it demands a laptop, internet and roughly twenty hours a week. Most people who drop out do so because of the hours, not the difficulty.',
      },
      {
        kind: 'onjob',
        label: 'Self-taught, in public, with a community around you',
        duration: '9–18 months to first paid work',
        programmes: ['klab-mentorship', 'alx-software'],
        reality:
          'Free, and the hardest route to finish alone. Only viable if you show up somewhere like kLab weekly and build things people can see.',
      },
    ],
    nextSteps: {
      studying: [
        'Show your sketch to a classmate and see where they get stuck.',
        'Ask the school how often you can use its computer lab.',
      ],
      working: [
        'Build one part of the sketch and test it with a friend.',
        'Ask a developer to review one change.',
      ],
    },
  },
  {
    id: 'data',
    title: 'Data and analysis',
    tagline: 'Turn Rwandan data into decisions banks, ministries and NGOs act on.',
    dayToDay:
      'You clean messy data, look for what it actually says, and explain the answer to people who will make a decision with it. Half the skill is the explaining.',
    traits: { analyse: 4, organise: 2, teach: 1 },
    favouredTracks: ['mpc', 'meg', 'mcb'],
    needsComputer: true,
    fieldwork: false,
    places: ['kigali', 'secondary-city', 'remote-abroad'],
    motives: ['keep-learning', 'steady-income', 'respected-skill'],
    risk: ['salaried', 'job-plus-side'],
    today: 'Write down five recent expenses and find the largest one.',
    resources: [
      { label: 'Rwanda data archive', source: 'https://microdatabk.statistics.gov.rw/home', checked: '2026-12-23' },
      { label: 'RSSB careers', source: 'https://www.rssb.rw/career', checked: '2026-12-23' },
    ],
    routes: [
      {
        kind: 'degree',
        label: 'Statistics, economics or information systems degree',
        duration: '4 years',
        programmes: ['ur-applied-statistics', 'ur-information-systems', 'kepler-management'],
        reality:
          'Statistics is the most direct degree, and the least crowded. Banks, RSSB, NISR and the big NGOs recruit from it every year.',
      },
      {
        kind: 'short',
        label: 'Data analytics programme plus real datasets',
        duration: '4–6 months, part time',
        programmes: ['alx-data'],
        reality:
          'Works if you can commit evenings and have laptop access. Pair it with NISR open data so your practice is about Rwanda, not a tutorial city.',
      },
      {
        kind: 'onjob',
        label: 'Analyst work inside a job you already have',
        duration: '6–12 months',
        programmes: ['alx-data'],
        reality:
          'If you already handle records, sales or M&E data, ask for the reporting work. That is the analyst job, before the title.',
      },
    ],
    nextSteps: {
      studying: [
        'Make a chart of your spending.',
        'Ask a teacher which maths topics the course uses.',
      ],
      working: [
        'Chart one public dataset and write a sentence about what you found.',
        'Ask an analyst which tool they use most.',
      ],
    },
  },
  {
    id: 'health',
    title: 'Nursing and clinical care',
    tagline: 'Be the person on shift when someone in your district needs help.',
    dayToDay:
      'You assess, treat and reassure people, keep careful records, and work in a team on a rota. It is physical, it is emotional, and it is needed everywhere.',
    traits: { care: 4, analyse: 2, organise: 1 },
    favouredTracks: ['pcb', 'mcb', 'tvet'],
    needsComputer: false,
    fieldwork: false,
    places: ['kigali', 'secondary-city', 'anywhere-rwanda'],
    motives: ['serve-community', 'steady-income', 'respected-skill'],
    risk: ['salaried'],
    today: 'Write down two questions you’d ask a nurse about a night shift.',
    resources: [
      { label: 'King Faisal Hospital placements', source: 'https://kfh.rw/educationtrainingdirectorate/', checked: '2026-12-23' },
      { label: 'CHUK clinical rotations', source: 'https://www.chuk.rw/internship/', checked: '2026-12-23' },
    ],
    routes: [
      {
        kind: 'degree',
        label: 'Nursing, midwifery or medicine degree',
        duration: '4–6 years',
        programmes: ['ur-nursing', 'ur-medicine', 'auca-public-health'],
        reality:
          'PCB or MCB makes entry straightforward. Sponsorship exists, competition is real, and placements will send you outside Kigali.',
      },
      {
        kind: 'diploma',
        label: 'Nursing and midwifery diploma',
        duration: '3 years',
        programmes: ['kibogora-nursing'],
        reality:
          'A shorter, cheaper route into registered practice, often outside Kigali. You can upgrade to a BSc while working.',
      },
      {
        kind: 'short',
        label: 'Certified care and community health training',
        duration: '3–9 months',
        programmes: ['rtb-community-health'],
        reality:
          'The fastest legitimate entry into paid care work, and a way to test whether the work suits you before committing years to it.',
      },
    ],
    nextSteps: {
      studying: [
        'Ask a nurse those questions.',
        'Check the science requirements at one nursing school.',
      ],
      working: [
        'Ask a teaching hospital about supervised placements.',
        'Check the licence requirements for a role you like.',
      ],
    },
  },
  {
    id: 'teaching',
    title: 'Teaching',
    tagline: 'Be the reason a subject finally makes sense to someone.',
    dayToDay:
      'You plan lessons, stand in front of a class, mark, and slowly get better at reading when a room has stopped following you.',
    traits: { teach: 4, care: 2, organise: 2 },
    favouredTracks: ['lang', 'heg', 'mcb', 'mpc', 'meg'],
    needsComputer: false,
    fieldwork: false,
    places: ['kigali', 'secondary-city', 'anywhere-rwanda'],
    motives: ['serve-community', 'steady-income', 'respected-skill'],
    risk: ['salaried', 'job-plus-side'],
    entryPay: {
      description: 'Secondary teachers with a bachelor’s degree · RWF 246,384 a month (2026 country study)',
      source: 'https://cdn.buttercms.com/content%3Dt%3Aattachment/V96XjLzGSmYtc3PYBR3A#page=15',
      checked: '2026-12-23',
    },
    today: 'Explain one tricky idea to a friend in two minutes.',
    resources: [
      { label: 'Green Hills Academy careers', source: 'https://greenhillsacademy.rw/careers/', checked: '2026-12-23' },
    ],
    routes: [
      {
        kind: 'degree',
        label: 'Bachelor of Education in your subject',
        duration: '3–4 years',
        programmes: ['ur-education', 'mkur-education'],
        reality:
          'Education degrees carry more government sponsorship than any other field, and a subject specialism gets you into secondary and private schools.',
      },
      {
        kind: 'diploma',
        label: 'Teacher Training College, after S3',
        duration: '3 years',
        programmes: ['ttc-primary'],
        reality:
          'Boarding, low cost, and it leads to a posting. The trade-off is that you commit to teaching early.',
      },
      {
        kind: 'onjob',
        label: 'Start tutoring and assisting, qualify while you work',
        duration: 'Start this month',
        programmes: ['mkur-education'],
        reality:
          'Private schools hire assistants and contract teachers without a full degree. Weekend programmes let you qualify while earning.',
      },
    ],
    nextSteps: {
      studying: [
        'Ask your friend to explain it back. Try another example if they get stuck.',
        'Ask a teacher which training route they took.',
      ],
      working: [
        'Turn that explanation into a short lesson plan.',
        'Ask a teacher to try your example and give you feedback.',
      ],
    },
  },
  {
    id: 'built',
    title: 'Construction and the built environment',
    tagline: 'Put up the roads, buildings and land records the country is still building.',
    dayToDay:
      'You are on site or between sites — setting out, checking work against drawings, managing materials and people, and solving what the drawing did not anticipate.',
    traits: { build: 4, field: 3, organise: 2, analyse: 1 },
    favouredTracks: ['mpc', 'tvet', 'mcb'],
    needsComputer: false,
    fieldwork: true,
    places: ['kigali', 'secondary-city', 'anywhere-rwanda'],
    motives: ['respected-skill', 'steady-income', 'build-my-own'],
    risk: ['salaried', 'job-plus-side', 'own-thing'],
    today: 'Sketch your room and mark the length of one wall.',
    resources: [
      { label: 'RTB measuring and welding module', source: 'https://www.elearning.rtb.gov.rw/course/view.php?id=492', checked: '2026-12-23' },
    ],
    routes: [
      {
        kind: 'degree',
        label: 'Civil engineering or land surveying degree',
        duration: '4 years',
        programmes: ['ur-civil-engineering', 'ines-land-surveying'],
        reality:
          'Needed to sign off work professionally and to reach project management. Surveying is less crowded than civil engineering and in constant demand.',
      },
      {
        kind: 'diploma',
        label: 'Construction technology diploma',
        duration: '2 years',
        programmes: ['iprc-kigali-construction'],
        reality:
          'Site-ready in two years, and contractors hire diplomas directly. You can top up to a degree part time later.',
      },
      {
        kind: 'short',
        label: 'Certified trade — masonry, plumbing, tiling, carpentry',
        duration: '3–12 months',
        programmes: ['rtb-construction-trades'],
        reality:
          'The quickest route to earning, and with your own tools it becomes a business. Certification is what separates you from casual labour.',
      },
    ],
    nextSteps: {
      studying: [
        'Compare your sketch with a floor plan.',
        'Ask a technical school to show you a student project.',
      ],
      working: [
        'Draw the room to scale and label the measurements.',
        'Ask a technician to check your drawing.',
      ],
    },
  },
  {
    id: 'agri',
    title: 'Agribusiness and food systems',
    tagline: 'Make Rwandan farming pay better — as an agronomist, a processor or a trader.',
    dayToDay:
      'You are in fields, cooperatives, cold rooms and markets: advising farmers, fixing what spoils between harvest and sale, and keeping records that let a business grow.',
    traits: { field: 4, build: 2, organise: 2, analyse: 2 },
    favouredTracks: ['mcb', 'pcb', 'meg', 'tvet'],
    needsComputer: false,
    fieldwork: true,
    places: ['anywhere-rwanda', 'secondary-city', 'kigali'],
    motives: ['serve-community', 'build-my-own', 'steady-income'],
    risk: ['salaried', 'job-plus-side', 'own-thing'],
    today: 'Pick one crop and compare its price at two stalls.',
    resources: [
      { label: 'One Acre Fund careers', source: 'https://oneacrefund.org/careers', checked: '2026-12-23' },
    ],
    routes: [
      {
        kind: 'degree',
        label: 'Agriculture, conservation agriculture or food science degree',
        duration: '3–4 years',
        programmes: ['rica-agriculture', 'ur-agriculture'],
        reality:
          'RICA is residential and unusually hands-on; UR CAVM is the traditional route. Both put you in the field, not behind a desk.',
      },
      {
        kind: 'diploma',
        label: 'Food processing or agri-technology diploma',
        duration: '2 years',
        programmes: ['iprc-agri-food'],
        reality:
          'Processing is where the margin is. Diplomas here lead into factories and cooperatives that are hiring now.',
      },
      {
        kind: 'short',
        label: 'Certified short course plus one season of real production',
        duration: '3–6 months',
        programmes: ['rtb-agribusiness'],
        reality:
          'Cheap and fast, and it pairs with land you or your family already have. One season of records is worth more than a certificate alone.',
      },
    ],
    nextSteps: {
      studying: [
        'Ask a seller how much spoils before it sells.',
        'Compare the practical work in two agriculture programmes.',
      ],
      working: [
        'Estimate the cost of getting one sack to market.',
        'Ask a grower which costs you missed.',
      ],
    },
  },
  {
    id: 'finance',
    title: 'Accounting and finance',
    tagline: 'Be the person who knows where the money went, and what it should do next.',
    dayToDay:
      'You reconcile, report and check. It is careful, deadline-driven work, and it makes you useful to every organisation that exists.',
    traits: { analyse: 3, organise: 4 },
    favouredTracks: ['meg', 'mpc', 'heg', 'tvet'],
    needsComputer: true,
    fieldwork: false,
    places: ['kigali', 'secondary-city', 'anywhere-rwanda'],
    motives: ['steady-income', 'respected-skill', 'keep-learning'],
    risk: ['salaried', 'job-plus-side'],
    today: 'List yesterday’s spending and check it against your balance.',
    resources: [
      { label: 'PwC Rwanda careers', source: 'https://www.pwc.com/rw/en/careers.html', checked: '2026-12-23' },
      { label: 'RSSB careers', source: 'https://www.rssb.rw/career', checked: '2026-12-23' },
    ],
    routes: [
      {
        kind: 'degree',
        label: 'Accounting, finance or business degree',
        duration: '4 years',
        programmes: ['ur-accounting', 'uok-business', 'kepler-management'],
        reality:
          'The standard route, and evening intakes make it possible while working. Banks and audit firms recruit from it annually.',
      },
      {
        kind: 'onjob',
        label: 'CPA Rwanda, exam by exam, while you work',
        duration: '2–4 years',
        programmes: ['icpar-cpa'],
        reality:
          'The qualification employers actually pay for. You can start as a bookkeeper and be a certified accountant without a full degree.',
      },
      {
        kind: 'short',
        label: 'Bookkeeping and business records for small businesses',
        duration: '3 months',
        programmes: ['icpar-cpa'],
        reality:
          'Small businesses and SACCOs need clean books and rarely have them. It is a real first rung, and it pays from month one.',
      },
    ],
    nextSteps: {
      studying: [
        'Keep a simple ledger for a week.',
        'Ask a club treasurer to show you a blank cashbook.',
      ],
      working: [
        'Build a sample cashbook in a spreadsheet.',
        'Ask a bookkeeper to check your totals.',
      ],
    },
  },
  {
    id: 'design',
    title: 'Design and digital media',
    tagline: 'Make the things people see — and get paid for craft, not just taste.',
    dayToDay:
      'You take a brief, make something, and defend the choices you made. Client work is half the craft and half the conversation.',
    traits: { create: 4, persuade: 2, build: 1 },
    favouredTracks: ['lang', 'heg', 'tvet', 'unsure'],
    needsComputer: true,
    fieldwork: false,
    places: ['kigali', 'remote-abroad', 'secondary-city'],
    motives: ['build-my-own', 'own-my-time', 'keep-learning', 'respected-skill'],
    risk: ['job-plus-side', 'own-thing', 'salaried'],
    today: 'Redraw a flyer so the date and place stand out.',
    resources: [
      { label: 'kLab workshops', source: 'https://klab.rw/', checked: '2026-12-23' },
    ],
    routes: [
      {
        kind: 'diploma',
        label: 'Creative arts or multimedia diploma',
        duration: '2 years',
        programmes: ['iprc-creative-arts'],
        reality:
          'Gives you structure, equipment and a cohort. What you leave with that matters is the portfolio, not the paper.',
      },
      {
        kind: 'short',
        label: 'Short course plus paid client work from week one',
        duration: '3–6 months',
        programmes: ['rtb-design-short'],
        reality:
          'The most common real route. Charge from your third piece of work, even if the price is small.',
      },
      {
        kind: 'onjob',
        label: 'Apprentice yourself to a studio',
        duration: '6–12 months',
        programmes: ['rtb-design-short'],
        reality:
          'Studios in Kigali take on juniors who can already do one thing well. Pick one — posters, video, brand, product — before you knock on doors.',
      },
      {
        kind: 'degree',
        label: 'A degree that pairs creative work with business',
        duration: '3–4 years',
        programmes: ['alu-entrepreneurial-leadership'],
        reality:
          'Worth it if you want to run a studio rather than work in one. Not required to start earning.',
      },
    ],
    nextSteps: {
      studying: [
        'Show both versions to a friend for five seconds each.',
        'Ask which details they remember and revise the flyer.',
      ],
      working: [
        'Make a phone version of your flyer.',
        'Save both versions with a line about what you changed.',
      ],
    },
  },
  {
    id: 'tourism',
    title: 'Tourism, hospitality and conservation',
    tagline: 'Work where Rwanda meets its visitors — hotels, parks and guiding.',
    dayToDay:
      'You look after guests or land, in a team on shifts. Languages, patience and presence carry you further than qualifications.',
    traits: { persuade: 2, care: 2, field: 3, organise: 2 },
    favouredTracks: ['lang', 'heg', 'tvet', 'mcb'],
    needsComputer: false,
    fieldwork: true,
    places: ['kigali', 'secondary-city', 'anywhere-rwanda'],
    motives: ['serve-community', 'keep-learning', 'steady-income', 'own-my-time'],
    risk: ['salaried', 'job-plus-side', 'own-thing'],
    today: 'Record a one-minute welcome for a visitor to your district.',
    resources: [],
    routes: [
      {
        kind: 'diploma',
        label: 'Hospitality management or conservation diploma',
        duration: '2 years',
        programmes: ['iprc-hospitality', 'iprc-kitabi-conservation'],
        reality:
          'IPRC Kitabi sits beside Nyungwe and is the most direct route into park work. Hospitality diplomas lead into supervisory roles faster than starting on the floor.',
      },
      {
        kind: 'short',
        label: 'Certified short course, then start on the floor',
        duration: '3–6 months',
        programmes: ['rtb-hospitality-short'],
        reality:
          'Hotels hire on attitude and language and promote from inside. Certification gets you the interview.',
      },
      {
        kind: 'onjob',
        label: 'Start in a lodge or restaurant and add languages',
        duration: 'Start this season',
        programmes: ['rtb-hospitality-short'],
        reality:
          'The industry genuinely promotes people who show up and learn French, English or Swahili properly.',
      },
    ],
    nextSteps: {
      studying: [
        'Try your welcome in a second language.',
        'Ask a guide how they trained.',
      ],
      working: [
        'Plan a half-day visit with times and costs.',
        'Ask a local host to check the route.',
      ],
    },
  },
  {
    id: 'energy',
    title: 'Energy, electrical and technical trades',
    tagline: 'Install and keep running the power, solar and machines the country depends on.',
    dayToDay:
      'You diagnose, install, maintain and repair — in workshops, on poles, on roofs and in customers’ homes. When it works, it is because of you.',
    traits: { build: 4, analyse: 2, field: 3 },
    favouredTracks: ['mpc', 'tvet', 'pcb'],
    needsComputer: false,
    fieldwork: true,
    places: ['anywhere-rwanda', 'secondary-city', 'kigali'],
    motives: ['respected-skill', 'steady-income', 'build-my-own'],
    risk: ['salaried', 'job-plus-side', 'own-thing'],
    today: 'Draw a power tool you know and label its safety features.',
    resources: [
      { label: 'RTB welding module', source: 'https://www.elearning.rtb.gov.rw/course/view.php?id=492', checked: '2026-12-23' },
      { label: 'Rwanda Energy Group careers', source: 'https://www.reg.rw/jobs/current', checked: '2026-12-23' },
      { label: 'Ampersand Rwanda careers', source: 'https://ampersand-rwanda-ltd.breezy.hr/', checked: '2026-12-23' },
    ],
    routes: [
      {
        kind: 'diploma',
        label: 'Renewable energy, electrical or electronics diploma',
        duration: '2 years',
        programmes: ['iprc-tumba-renewable', 'iprc-tumba-ict'],
        reality:
          'IPRC Tumba is the strongest technical intake outside Kigali, and off-grid solar is where rural electrification money is going.',
      },
      {
        kind: 'short',
        label: 'Certified electrical installation or solar PV training',
        duration: '3–12 months',
        programmes: ['rtb-electrical-trades'],
        reality:
          'Licensed installers get contracts; uncertified ones get day labour. This is the cheapest route to a real trade.',
      },
      {
        kind: 'degree',
        label: 'Electrical and electronics engineering degree',
        duration: '4 years',
        programmes: ['ur-electrical-engineering'],
        reality:
          'Needed for design and project roles at REG and large contractors, not for installation work.',
      },
    ],
    nextSteps: {
      studying: [
        'Ask a workshop instructor to check the labels.',
        'Compare two technical courses by hours of supervised practice.',
      ],
      working: [
        'Ask a technician which certification their employer checks.',
        'Look up a supervised practical course.',
      ],
    },
  },
  {
    id: 'public',
    title: 'Public service, law and governance',
    tagline: 'Work inside the institutions that decide how things run.',
    dayToDay:
      'You read, write, argue and administer — files, cases, plans and meetings. Precision and patience are the whole job.',
    traits: { persuade: 3, organise: 3, analyse: 2, teach: 1 },
    favouredTracks: ['heg', 'lang', 'meg'],
    needsComputer: true,
    fieldwork: false,
    places: ['kigali', 'secondary-city', 'anywhere-rwanda'],
    motives: ['serve-community', 'respected-skill', 'steady-income'],
    risk: ['salaried'],
    today: 'Summarise a public notice in three sentences.',
    resources: [
      { label: 'ILPD Diploma in Legal Practice', source: 'https://www.ilpd.ac.rw/academic/postgraduate-programmes/diploma-in-legal-practice', checked: '2026-12-23' },
    ],
    routes: [
      {
        kind: 'degree',
        label: 'Law, public administration or economics degree',
        duration: '4 years',
        programmes: ['ur-law', 'ulk-public-admin', 'kepler-management'],
        reality:
          'A degree is the entry requirement for almost every public post. Law also requires ILPD in Nyanza before you can practise.',
      },
      {
        kind: 'onjob',
        label: 'Start in district administration and qualify further',
        duration: '1–3 years',
        programmes: ['ulk-public-admin'],
        reality:
          'District posts are less contested than Kigali ones, and evening programmes let you add the qualification while employed.',
      },
    ],
    nextSteps: {
      studying: [
        'Ask a classmate to explain the notice from your summary.',
        'Compare a law programme with public administration.',
      ],
      working: [
        'Draft a plain-language reply to a question about the notice.',
        'Look up the documents required for one district post.',
      ],
    },
  },
  {
    id: 'venture',
    title: 'Running your own thing',
    tagline: 'Build a business — a trade, a shop, a service — that pays you and others.',
    dayToDay:
      'You sell, deliver, count and fix, all week. Nobody sets your hours, which is the best and the worst of it.',
    traits: { persuade: 4, organise: 3, build: 1, create: 1 },
    favouredTracks: ['meg', 'heg', 'tvet', 'unsure'],
    needsComputer: false,
    fieldwork: true,
    places: ['kigali', 'secondary-city', 'anywhere-rwanda', 'remote-abroad'],
    motives: ['build-my-own', 'own-my-time', 'serve-community'],
    risk: ['own-thing', 'job-plus-side'],
    today: 'Ask a neighbour what they’d pay someone to take off their hands.',
    resources: [
      { label: 'Norrsken House Kigali', source: 'https://www.norrsken.org/houses/kigali', checked: '2026-12-23' },
      { label: 'Inkomoko careers', source: 'https://www.inkomoko.com/get-involved/careers', checked: '2026-12-23' },
    ],
    routes: [
      {
        kind: 'short',
        label: 'Learn a trade or skill you can sell, then sell it',
        duration: '3–6 months',
        programmes: ['rtb-construction-trades', 'rtb-design-short', 'rtb-agribusiness'],
        reality:
          'The most reliable version of this path: a certified skill, your own tools, and customers you find yourself.',
      },
      {
        kind: 'onjob',
        label: 'Work in the business you eventually want to run',
        duration: '1–2 years',
        programmes: ['klab-mentorship'],
        reality:
          'Learning someone else’s trade on their payroll is the cheapest business education there is.',
      },
      {
        kind: 'degree',
        label: 'Business or entrepreneurial leadership degree',
        duration: '3–4 years',
        programmes: ['alu-entrepreneurial-leadership', 'uok-business'],
        reality:
          'Useful for networks and for financing conversations. It will not, by itself, produce customers.',
      },
    ],
    nextSteps: {
      studying: [
        'Ask two more people about the same problem.',
        'Estimate the cost of solving it once.',
      ],
      working: [
        'Write a one-sentence offer and name a price.',
        'Ask three potential customers what they would change.',
      ],
    },
  },
];

const BY_ID = new Map(PATHS.map((path) => [path.id, path]));

export function pathById(id: string): CareerPath | undefined {
  return BY_ID.get(id);
}
