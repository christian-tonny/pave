import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { api, student, interview } from './support.mjs';
const require = createRequire(import.meta.url);
const { saveAnswers, loadAnswers, saveGuestSkills, moveGuestInterview } = require('../lib/pave/storage.ts');

const form = {clerkId:'untrusted', email:'test@example.invalid', firstName:'Test', lastName:'Only'};
test('a different identity cannot claim an account with a browser-supplied email', async () => {
  const { t, me } = await student();
  await me.mutation(api.studentProfiles.finishInterview, {answers:interview});
  const other = t.withIdentity({tokenIdentifier:'other',subject:'signed-id',email:'other@example.invalid',emailVerified:true});
  await other.mutation(api.users.store,form);
  assert.equal(await other.query(api.studentProfiles.myPath),null);
  assert.deepEqual((await me.query(api.studentProfiles.myPath)).answers,interview);
  const account = await other.query(api.users.current);
  assert.equal(account.clerkId,'signed-id');
  assert.equal(account.email,'other@example.invalid');
});

test('only a verified sign-in email can link an unclaimed profile, never a bound one', async () => {
  const { t } = await student();
  const email = 'invited@example.invalid';
  const id = await t.run(ctx=>ctx.db.insert('users',{email,firstName:'Test',lastName:'Invite',role:'student',createdAt:0}));
  const unverified = t.withIdentity({tokenIdentifier:'new', email, emailVerified:false});
  await assert.rejects(unverified.mutation(api.users.store,{...form,email}),/verified/i);
  const verified = t.withIdentity({tokenIdentifier:'new', email, emailVerified:true});
  assert.equal(await verified.mutation(api.users.store,form),id);
  const second = t.withIdentity({tokenIdentifier:'second',email,emailVerified:true});
  await assert.rejects(second.mutation(api.users.store,{...form,email}));
  assert.equal(await second.query(api.users.current),null);
});

test('old save payloads reach server scoring and cannot supply their own score',async()=>{
  const {me} = await student();
  const assessmentId = await me.run(ctx=>ctx.db.insert('assessments',{type:'interests',title:'Test only',duration:1,icon:'',description:'',questionCount:25,questions:[]}));
  await assert.rejects(me.mutation(api.assessments.saveResult,{assessmentId,answers:{},careerMatches:[],scores:{}}),/Could not score/);
});

test('a finished guest run moves once at sign-in, after a successful save, without replacing existing work',async()=>{
  const {me} = await student();
  const d = new Map();
  global.window={localStorage:{getItem:k=>d.get(k),setItem:(k,v)=>d.set(k,v),removeItem:k=>d.delete(k)}};
  try {
    saveAnswers(interview);
    saveGuestSkills({skills:['English','Google Docs'],practice:[]});
    await assert.rejects(moveGuestInterview('test-student',async()=>{throw Error('offline')}),/offline/);
    assert.deepEqual(loadAnswers(),interview);
    const save = args=>me.mutation(api.studentProfiles.finishInterview,args);
    assert.equal(await moveGuestInterview('test-student',save),true);
    assert.deepEqual(loadAnswers(),{});
    const saved = await me.query(api.studentProfiles.myPath);
    assert.deepEqual(saved.answers,interview);
    assert.deepEqual(saved.skills,['English','Google Docs']);
    await moveGuestInterview('second',()=>assert.fail('already moved'));
    await save({answers:{...interview,place:['secondary-city']},importSkills:[]});
    assert.deepEqual(await me.query(api.studentProfiles.myPath),saved);
  } finally {delete global.window}
});

test('signed-in results wait for authentication and fall back without calling an unavailable query',()=>{
  const { profileMode } = require('../lib/pave/storage.ts');
  assert.equal(profileMode(true,true,null),'loading');
  assert.equal(profileMode(true,false,undefined),'loading');
  assert.equal(profileMode(true,false,null),'loading');
  assert.equal(profileMode(true,false,{role:'student'}),'local');
  assert.equal(profileMode(true,false,{hasPaths:true}),'account');
  assert.equal(profileMode(false,false,null),'local');
});

const { listings, opportunitiesFor } = require('../lib/pave/opportunities.ts');
const { nextStep } = require('../lib/pave/practice.ts');
test('a completed exercise leads to the next gap and then a real action without certifying skills',async()=>{
  const {me}=await student();
  await me.mutation(api.studentProfiles.finishInterview,{answers:interview});
  const skills=['English','Google Docs','WhatsApp'];
  await me.mutation(api.studentProfiles.saveSkills,{skills});
  const [match]=opportunitiesFor({skills},'bridge-volunteer').matches;
  for(const skill of ['Google Sheets','Google Forms']){
    const profile=await me.query(api.studentProfiles.myPath);
    const step=nextStep(match,profile.practice);
    assert.equal(step.skill,skill);
    assert.ok(step.learn);
    assert.equal(await me.mutation(api.studentProfiles.practise,{id:match.id,skill,answer:step.choices[step.correct]}),true);
  }
  const saved=await me.query(api.studentProfiles.myPath);
  assert.deepEqual(saved.skills,skills);
  assert.equal(nextStep(match,saved.practice).source,match.source);
});

test('one common app or language alone is not a programme fit',()=>{
  for (const skill of ['WhatsApp','English']) assert.deepEqual(opportunitiesFor({skills:[skill]}).matches,[]);
});

test('closed roles, paid internships, rolling volunteer dates and last check are visible before expanding',()=>{
  const { OpportunityCard } = require('../components/pave/opportunity-list.tsx');
  const {createElement} = require('react');
  const {renderToStaticMarkup} = require('react-dom/server');
  for(const item of listings.slice(0,2)){
    const [match]=opportunitiesFor({skills:item.required},item.id).matches;
    const html=renderToStaticMarkup(createElement(OpportunityCard,{match,practice:[],open:false}));
    assert.match(html,/23 Dec 2026/);
    if(item.id==='nar-internship'){
      assert.match(html,/no open roles right now/i);
      assert.match(html,/paid internship/i);
      assert.doesNotMatch(html,/apply now/i);
    }else{
      assert.match(html,/February to April/);
      assert.match(html,/rolling/i);
    }
  }
});

test('specialist roles need relevant experience and expire at midnight in Kigali',()=>{
  const nurse=listings.find(item=>item.id==='medx-nurse');
  assert.ok(nurse);
  const find=(skills,at)=>opportunitiesFor({skills},nurse.id,listings,Date.parse(at)).matches;
  assert.equal(find(['English','Communication','Computer basics'],'2026-12-23').length,0);
  assert.equal(find(nurse.required,'2027-01-08T21:59Z').length,1);
  assert.equal(find(nurse.required,'2027-01-08T22:00Z').length,0);
  const course=opportunitiesFor({skills:['Welding','Workshop safety']}).matches[0];
  assert.equal(course.action,'learn');
});

test('after practice the student can ask a mentor and apply only where available',()=>{
  const { OpportunityDetail } = require('../components/pave/opportunity-detail.tsx');
  const {createElement} = require('react');
  const {renderToStaticMarkup} = require('react-dom/server');
  for (const item of listings.slice(0,2)){
    const [match]=opportunitiesFor({skills:item.required.slice(0,-1)},item.id).matches;
    const html=renderToStaticMarkup(createElement(OpportunityDetail,{match,practice:[nextStep(match).key]}));
    assert.match(html,/href="\/mentors"/);
    assert.ok(html.includes(item.source));
    if(item.id==='nar-internship') assert.doesNotMatch(html,/Apply/);
    else assert.match(html,/Apply/);
  }
});

test('every path offers a task for today, weekly actions and a source for any starting pay',()=>{
  const {PATHS} = require('../lib/pave/paths.ts');
  for (const path of PATHS) {
    assert.ok(path.today && path.today.length < 110, path.title);
    assert.ok(path.nextSteps.studying.length && path.nextSteps.working.length);
    if (path.entryPay) assert.match(path.entryPay.source,/^https:\/\//);
  }
  assert.ok(PATHS.find(path=>path.id==='teaching').entryPay);
});

test('a guest keeps only exercises with correct answers when signing in',async()=>{
  const {me}=await student();
  const data=new Map();
  global.window={localStorage:{getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}};
  try {
    saveAnswers(interview);
    const skills=['English','Google Docs','WhatsApp'];
    const practice=['bridge-volunteer:Google Sheets:v1','bridge-volunteer:Google Forms:v1'];
    saveGuestSkills({skills,practice,responses:{[practice[0]]:'=SUM(B2:B5)',[practice[1]]:'Checkboxes'}});
    await moveGuestInterview('test-student',args=>me.mutation(api.studentProfiles.finishInterview,args));
    const path=await me.query(api.studentProfiles.myPath);
    assert.deepEqual(path.practice,practice.slice(0,1));
    assert.deepEqual(path.skills,skills);
  } finally {delete global.window}
});

test('a closed programme never outranks a usable next step',()=>{
  const skills=['English','Research','Computer basics','Communication','Google Docs','WhatsApp'];
  const {matches}=opportunitiesFor({skills});
  assert.equal(matches[0].id,'bridge-volunteer');
});
