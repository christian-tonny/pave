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
    await moveGuestInterview('test-student',save);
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
