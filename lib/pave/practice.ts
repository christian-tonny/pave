import type { OpportunityMatch } from './opportunities';

const exercises: Record<string, { prompt: string; choices: string[]; correct: number; hint: string }> = {
  English: {
    prompt: 'You’re inviting a class to a workshop. Which sentence would you send?',
    choices: ['The session start at nine.', 'The session starts at nine.', 'The session starting at nine.'],
    correct: 1, hint: 'One session takes a singular verb.',
  },
  'Google Docs': {
    prompt: 'A teacher needs to leave notes on your lesson plan without changing it. Which access should you give?',
    choices: ['Viewer', 'Editor', 'Commenter'],
    correct: 2, hint: 'Viewers can only read. Editors can change the lesson plan.',
  },
  'Google Sheets': {
    prompt: 'Four classes need exercise books. Cells B2 to B5 hold the quantities. Which formula gives you the total?',
    choices: ['=COUNT(B2:B5)', '=SUM(B2:B5)', '=AVERAGE(B2:B5)'],
    correct: 1, hint: 'COUNT counts the classes. You want to add up the books.',
  },
  'Google Forms': {
    prompt: 'Each volunteer can join just one shift. Which question type would you use?',
    choices: ['Multiple choice', 'Checkboxes', 'Paragraph'],
    correct: 0, hint: 'Look for the option that only allows one selection.',
  },
  WhatsApp: {
    prompt: 'A teacher asks for one pupil’s attendance record. Where should you reply?',
    choices: ['The parent group', 'Your status', 'A private chat with the authorised teacher'],
    correct: 2, hint: 'Keep the pupil’s information private.',
  },
  'Computer basics': {
    prompt: 'You need a clean copy of a report and a version for edits. What would you do first?',
    choices: ['Rename the report', 'Make a copy', 'Move it to another folder'],
    correct: 1, hint: 'Changing a name or location still leaves you with one file.',
  },
  Research: {
    prompt: 'Six of ten students at one workshop want a second session. Which claim can you support?',
    choices: ['Six participants asked for another session.', 'Most students in Rwanda want more workshops.', 'Every school needs a second session.'],
    correct: 0, hint: 'Your evidence covers only the people at this workshop.',
  },
  Communication: {
    prompt: 'A meeting moves from 9 to 10 tomorrow. Which update leaves the least room for confusion?',
    choices: ['We start later.', 'Tomorrow’s meeting starts at 10 am instead of 9 am.', 'Please check the new time.'],
    correct: 1, hint: 'Include the day and both times.',
  },
};

export function nextStep(match: OpportunityMatch) {
  const skill = match.gaps[0];
  if (!skill) return { source: match.source };
  return { ...exercises[skill], skill, key: `${match.id}:${skill}:v1` };
}

export function verifyPractice(match: OpportunityMatch | undefined, skill: string, answer: string) {
  if (!match) return null;
  const step = nextStep(match);
  return 'skill' in step && step.skill === skill && step.choices[step.correct] === answer ? step.key : null;
}
