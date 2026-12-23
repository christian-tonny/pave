import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
import test from 'node:test';
import assert from 'node:assert/strict';
import { api, student, interview } from './support.mjs';
const { scoreInterview } = require('../lib/pave/match.ts');
const { saveAnswers, loadAnswers } = require('../lib/pave/storage.ts');
const { calculateProfileFromAnswers, matchStudentToCareers } = require('../lib/assessment-algorithm.ts');

test('a returning student has multiple paths and their Rwandan school context, even in a new browser', async () => {
  const { t, me } = await student();
  await me.mutation(api.studentProfiles.finishInterview, { answers: interview });
  const result = await t.withIdentity({ tokenIdentifier: 'test-student' }).query(api.studentProfiles.myPath);
  assert.equal(result.answers.track[0], 'mpc');
  assert.equal(result.answers.place[0], 'kigali');
  assert.equal(result.suggestions.length, 3);
  assert.deepEqual(result.skills, []);
  assert.equal(await t.withIdentity({ tokenIdentifier: 'someone-else' }).query(api.studentProfiles.myPath), null);
  assert.doesNotMatch(scoreInterview(interview).summary, /fits you best/i);
});

test('unknown, duplicate and incomplete answers cannot produce or overwrite a result', async () => {
  const { me } = await student();
  for (const answers of [{}, { ...interview, stage: ['invalid'] }, { ...interview, enjoyed: ['clubs','clubs'] }]) {
    assert.throws(() => scoreInterview(answers), /score/i);
    await assert.rejects(me.mutation(api.studentProfiles.finishInterview, { answers }), /score/i);
  }
  assert.equal(await me.query(api.studentProfiles.myPath), null);
});

test('guest saves report storage failure and keep the last saved interview', () => {
  const data = new Map();
  global.window = {localStorage: {getItem: k => data.get(k), setItem: (k,v) => data.set(k,v)}};
  try {
    assert.equal(saveAnswers(interview), true);
    window.localStorage.setItem = () => {throw Error('quota')};
    assert.equal(saveAnswers({}), false);
    assert.deepEqual(loadAnswers(), interview);
  } finally { delete global.window; }
});

const answers = Object.fromEntries(Array.from({length:25}, (_,i) => ['q'+(i+1), i < 12 ? 3 : 0]));
test('partial responses and unscorable careers never turn into scores', () => {
  assert.throws(() => calculateProfileFromAnswers({q1: 0}), /score/i);
  assert.throws(() => calculateProfileFromAnswers({...answers,q13: 2}), /score/i);
  const profile = calculateProfileFromAnswers(answers);
  assert.deepEqual(matchStudentToCareers(profile, [{_id:'fake'}]), []);
  const career = {interestProfile:profile.riasec,valueProfile:profile.values,workEnvironment:profile.environment};
  const [match] = matchStudentToCareers(profile, [{...career,valueProfile:Object.fromEntries(Object.entries(profile.values).reverse())}]);
  assert.equal(match.valueScore,100);
  assert.equal(match.personalityScore,undefined);
});

test('the 25-question assessment saves suggestions atomically and deletion restores the previous profile', async () => {
  const {me} = await student();
  const assessmentId = await me.run(ctx => ctx.db.insert('assessments',{
    type:'interests',title:'Test only',duration:1,icon:'',description:'',questionCount:25,
    questions:Object.keys(answers).map((id,i)=>({id,text:'Test question',type:i<12||i>=18&&i<22?'scale':'multiple_choice',options:i<18?['a','b']:['a','b','c','d']}))
  }));
  await assert.rejects(me.mutation(api.assessments.saveResult,{assessmentId,answers}),/score/i);
  assert.equal(await me.query(api.studentProfiles.myPath),null);
  await me.mutation(api.studentProfiles.finishInterview,{answers:interview});
  const profile = calculateProfileFromAnswers(answers);
  await me.run(async ctx => {
    for (const title of ['Test A','Test B']) await ctx.db.insert('careers',{
      title,shortDescription:'Test only',category:'Test',fullDescription:'',videoUrl:'',videoThumbnail:'',
      salaryMin:0,salaryMax:0,currency:'',requiredEducation:'',requiredSkills:[],careerPath:[],
      relatedCareerIds:[],views:0,saves:0,interestProfile:profile.riasec,valueProfile:profile.values,workEnvironment:profile.environment,
    });
  });
  const {resultId} = await me.mutation(api.assessments.saveResult,{
    assessmentId, answers, careerMatches:[], scores:{topRIASEC:['untrusted']},
  });
  assert.ok(!(await me.run(ctx=>ctx.db.get(resultId))).scores.topRIASEC.includes('untrusted'));
  const saved = await me.query(api.studentProfiles.myPath);
  assert.equal(saved.resultId,resultId);
  assert.deepEqual(saved.suggestions.map(s=>s.title).sort(),['Test A','Test B']);
  await me.mutation(api.assessments.deleteResult,{resultId});
  assert.deepEqual((await me.query(api.studentProfiles.myPath)).answers, interview);
});

test('failed saves stay on the question, and results and dashboard do not substitute a score', async () => {
  const {readFileSync} = await import('node:fs');
  const page = name => readFileSync(`app/${name}/page.tsx`,'utf8');
  for (const name of ['interview','assessment/questions']) {
    assert.match(page(name),/role="alert"/);
    assert.match(page(name),/couldn.t save/i);
  }
  for (const name of ['assessments','dashboard/student','assessment/results','interview/results']) {
    assert.doesNotMatch(page(name), /matchPercentage \|\| 0|perfect match|fits you best/i);
  }
  assert.match(page('dashboard/student'),/studentProfiles.myPath/);
});

test('a stale assessment labelled 25 questions cannot displace the supported one', () => {
  const { canScoreAssessment } = require('../lib/assessment-algorithm.ts');
  const questions = Object.keys(answers).map((id, i) => i < 12 || (i >= 18 && i < 22)
    ? { id, type:'scale' }
    : { id, type:'multiple_choice', options:Array(i < 18 ? 2 : 4).fill('test') });
  assert.equal(canScoreAssessment({ questionCount:25, questions:questions.slice(0,12) }), false);
  assert.equal(canScoreAssessment({ questionCount:25, questions }), true);
  questions[0] = { id:'q1', type:'multiple_choice', options:['test'] };
  assert.equal(canScoreAssessment({ questionCount:25, questions }), false);
});

test('on a shared device drafts and guest answers stay separate and failed saves can be retried', () => {
  const {clearAnswers} = require('../lib/pave/storage.ts');
  const data = new Map();
  global.window = {localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}};
  try {
    saveAnswers(interview);
    const draft = {stage:['in-tertiary']};
    saveAnswers(draft,'test-user');
    assert.deepEqual(loadAnswers('test-user'),draft);
    assert.deepEqual(loadAnswers('other-user'),{});
    clearAnswers('test-user');
    assert.deepEqual(loadAnswers('test-user'),{});
    assert.deepEqual(loadAnswers(),interview);
  } finally { delete global.window; }
});
