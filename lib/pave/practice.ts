import type { OpportunityMatch } from './opportunities';

const exercises: Record<string, { learn: string; prompt: string; choices: string[]; correct: number; hint: string }> = {
  English: {
    learn: 'For one person or thing, a present-tense verb often ends in “s”.',
    prompt: 'You’re inviting a class to a workshop. Which sentence would you send?',
    choices: ['The session start at nine.', 'The session starts at nine.', 'The session starting at nine.'],
    correct: 1, hint: 'One session takes a singular verb.',
  },
  'Google Docs': {
    learn: 'A commenter can suggest changes while the owner controls edits.',
    prompt: 'A teacher needs to leave notes on your lesson plan without changing it. Which access should you give?',
    choices: ['Viewer', 'Editor', 'Commenter'],
    correct: 2, hint: 'Viewers can only read. Editors can change the lesson plan.',
  },
  'Google Sheets': {
    learn: 'SUM adds the values in a range. A colon joins its first and last cells.',
    prompt: 'Four classes need exercise books. Cells B2 to B5 hold the quantities. Which formula gives you the total?',
    choices: ['=COUNT(B2:B5)', '=SUM(B2:B5)', '=AVERAGE(B2:B5)'],
    correct: 1, hint: 'COUNT counts the classes. You want to add up the books.',
  },
  'Google Forms': {
    learn: 'Multiple choice allows one answer. Checkboxes allow several.',
    prompt: 'Each volunteer can join just one shift. Which question type would you use?',
    choices: ['Multiple choice', 'Checkboxes', 'Paragraph'],
    correct: 0, hint: 'Look for the option that only allows one selection.',
  },
  WhatsApp: {
    learn: 'Share private information only with the person allowed to see it.',
    prompt: 'A teacher asks for one pupil’s attendance record. Where should you reply?',
    choices: ['The parent group', 'Your status', 'A private chat with the authorised teacher'],
    correct: 2, hint: 'Keep the pupil’s information private.',
  },
  'Computer basics': {
    learn: 'Make a separate working copy before editing an original file.',
    prompt: 'You need a clean copy of a report and a version for edits. What would you do first?',
    choices: ['Rename the report', 'Make a copy', 'Move it to another folder'],
    correct: 1, hint: 'Changing a name or location still leaves you with one file.',
  },
  Research: {
    learn: 'Keep your claim within the group you actually studied.',
    prompt: 'Six of ten students at one workshop want a second session. Which claim can you support?',
    choices: ['Six participants asked for another session.', 'Most students in Rwanda want more workshops.', 'Every school needs a second session.'],
    correct: 0, hint: 'Your evidence covers only the people at this workshop.',
  },
  Communication: {
    learn: 'When plans change, give the date and the old and new times.',
    prompt: 'A meeting moves from 9 to 10 tomorrow. Which update leaves the least room for confusion?',
    choices: ['We start later.', 'Tomorrow’s meeting starts at 10 am instead of 9 am.', 'Please check the new time.'],
    correct: 1, hint: 'Include the day and both times.',
  },
  Kinyarwanda: {
    learn: '“Murakoze” is a polite way to thank someone.',
    prompt: 'A colleague has helped you. Which word thanks them?',
    choices: ['Muraho', 'Murakoze', 'Murabeho'],
    correct: 1, hint: 'Choose the expression of gratitude.',
  },
  Nursing: {
    learn: 'A placement has a defined scope. Ask your supervisor before taking on unfamiliar tasks.',
    prompt: 'Someone asks you to do something outside your training. What do you do?',
    choices: ['Try alone', 'Ask a supervising nurse for help', 'Copy a video'],
    correct: 1, hint: 'Get qualified support before you act.',
  },
  'Patient records': {
    learn: 'Use invented cases for practice. Real records stay in authorised systems.',
    prompt: 'You need an example record for a class. Which do you use?',
    choices: ['A photo of a chart', 'A forwarded report', 'A fictional case'],
    correct: 2, hint: 'Avoid sharing anyone’s health details.',
  },
  Welding: {
    learn: 'SMAW stands for shielded metal arc welding.',
    prompt: 'Which workshop module covers SMAW?',
    choices: ['Arc welding', 'Wood finishing', 'Painting'],
    correct: 0, hint: 'Look for the word “arc”.',
  },
  'Workshop safety': {
    learn: 'Report damaged equipment to the instructor before anyone uses it.',
    prompt: 'A face shield is cracked. What comes first?',
    choices: ['Use it briefly', 'Stop and tell the instructor', 'Share it'],
    correct: 1, hint: 'Keep damaged equipment out of use.',
  },
  'Measuring and marking': {
    learn: 'One centimetre equals ten millimetres.',
    prompt: 'A drawing says 25 cm. Which mark is that on a millimetre ruler?',
    choices: ['25 mm', '2.5 mm', '250 mm'],
    correct: 2, hint: 'Multiply the centimetres by ten.',
  },
  Cooking: {
    learn: 'Scaling a recipe means multiplying each quantity by the same factor.',
    prompt: 'Four portions need two cups of rice. How much for twelve?',
    choices: ['Six cups', 'Four cups', 'Twelve cups'],
    correct: 0, hint: 'Twelve is three times four.',
  },
  'Food safety': {
    learn: 'Keep raw meat and ready-to-eat ingredients separate.',
    prompt: 'Which board should you use for salad?',
    choices: ['The one just used for raw chicken', 'A clean, separate board', 'Any dry board'],
    correct: 1, hint: 'Avoid cross-contamination.',
  },
  Organisation: {
    learn: 'Start with the task that other people need before they can begin.',
    prompt: 'The printer needs a headcount for name tags. Which comes first?',
    choices: ['Print tags', 'Sort tags', 'Confirm attendance'],
    correct: 2, hint: 'Find the number of people first.',
  },
  'Social media': {
    learn: 'Describe essential visual details in alternative text for screen reader users.',
    prompt: 'Which description makes a poster useful without seeing it?',
    choices: ['New poster', 'Careers fair, Friday at 10 am, Kigali campus', 'Image file'],
    correct: 1, hint: 'Include the event, time and place.',
  },
  'Data analysis': {
    learn: 'The median is the middle value after sorting an odd number of observations.',
    prompt: 'Three trips took 10, 45 and 20 minutes. What is the median?',
    choices: ['20 minutes', '45 minutes', '10 minutes'],
    correct: 0, hint: 'Put the shortest trip first and the longest last.',
  },
};

function practiceKey(match: OpportunityMatch, skill: string) {
  return `${match.id}:${skill}:v1`;
}

export function completedExercises(match: OpportunityMatch, practice: string[]) {
  return match.gaps.filter(skill => practice.includes(practiceKey(match, skill))).length;
}

export function nextStep(match: OpportunityMatch, practice: string[] = []) {
  const skill = match.gaps.find(gap => !practice.includes(practiceKey(match, gap)));
  if (!skill) return { source: match.source };
  return { ...exercises[skill], skill, key: practiceKey(match, skill) };
}

export function verifyPractice(match: OpportunityMatch | undefined, skill: string, answer: string, practice: string[] = []) {
  if (!match?.gaps.includes(skill)) return null;
  const key = practiceKey(match, skill);
  const step = nextStep(match, practice);
  if (!practice.includes(key) && (!('skill' in step) || step.skill !== skill)) return null;
  const exercise = exercises[skill];
  return exercise.choices[exercise.correct] === answer ? key : null;
}
