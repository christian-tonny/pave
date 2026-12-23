import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { api, interview, student } from './support.mjs';
const require = createRequire(import.meta.url);
const { listings, opportunitiesFor } = require('../lib/pave/opportunities.ts');

test('each missing skill has one practice step and a full match points to the source without claiming an application', () => {
  const { nextStep } = require('../lib/pave/practice.ts');
  for (const item of listings) {
    for (const skill of item.required) {
      const skills = [...item.required.filter(s => s !== skill), ...item.preferred];
      const [match] = opportunitiesFor({skills},item.id,listings,Date.parse(item.checked)).matches;
      const step = nextStep(match);
      assert.equal(step.skill,skill);
      assert.ok(step.prompt && step.choices.length === 3);
    }
    const [full] = opportunitiesFor({skills:item.required},item.id,listings,Date.parse(item.checked)).matches;
    assert.deepEqual(nextStep(full),{ source:item.source });
  }
});

test('only a correct response for the current gap earns that practice record, and it survives a return', async () => {
  const {t,me} = await student();
  await me.mutation(api.studentProfiles.finishInterview,{answers:interview});
  const skills = ['English','Google Docs','Google Forms','WhatsApp'];
  await me.mutation(api.studentProfiles.saveSkills,{skills});
  const verify = (changes={}) => me.mutation(api.studentProfiles.practise,{
    id:'bridge-volunteer',skill:'Google Sheets', answer:'=SUM(B2:B5)', ...changes,
  });
  const completed = async client => (await client.query(api.studentProfiles.myPath)).practice;
  await me.query(api.studentProfiles.opportunities,{id:'bridge-volunteer'});
  assert.deepEqual(await completed(me),[]);
  assert.equal(await verify({answer:'=COUNT(B2:B5)'}),false);
  assert.equal(await verify({skill:'Research'}),false);
  assert.equal(await verify({id:'unknown'}),false);
  assert.deepEqual(await completed(me),[]);
  assert.equal(await verify(),true);
  assert.equal(await verify(),true);
  const returning = t.withIdentity({tokenIdentifier:'test-student'});
  assert.deepEqual(await completed(returning),['bridge-volunteer:Google Sheets:v1']);
  assert.deepEqual((await returning.query(api.studentProfiles.myPath)).skills,skills);
  await returning.mutation(api.studentProfiles.saveSkills,{skills:['English']});
  assert.equal(await verify(),false);
});

test('the phone view has an actionable gap, honest empty state and no progress rewards', () => {
  const React = require('react');
  const {renderToStaticMarkup} = require('react-dom/server');
  const { OpportunityDetail } = require('../components/pave/opportunity-detail.tsx');
  const [match] = opportunitiesFor({skills:['English','Research','Communication']}, 'nar-internship').matches;
  const html = renderToStaticMarkup(React.createElement(OpportunityDetail,{match,practice:[]}));
  assert.match(html,/Computer basics/);
  assert.match(html,/Practise/);
  assert.match(html,/button/);
  assert.doesNotMatch(html,/streak|badge|practised|<table/i);
  const empty = renderToStaticMarkup(React.createElement(OpportunityDetail,{practice:[]}));
  assert.match(empty,/enough information/i);
  assert.doesNotMatch(empty,/Practise/);
});
