import { createRequire } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import { api, student, interview } from './support.mjs';
const require = createRequire(import.meta.url);
const { listings, opportunitiesFor } = require('../lib/pave/opportunities.ts');

test('matching needs a completed profile, even when called directly', async () => {
  const { me } = await student();
  assert.deepEqual(await me.query(api.studentProfiles.opportunities, {}), {error:'Finish the assessment first.'});
  await assert.rejects(me.mutation(api.studentProfiles.saveSkills,{skills:['English']}), /assessment first/i);
});

test('the Rwanda index is dated and sourced, with no placeholder employers or inferred skills', () => {
  assert.ok(listings.length > 0);
  for (const listing of listings) {
    assert.equal(listing.country, 'RW');
    assert.match(listing.source, /^https:\/\/(www\.bridge2charity\.org\/volunteer|neveragainrwanda\.org\/careers|www\.jobinrwanda\.com\/job\/[a-z0-9-]+|www\.elearning\.rtb\.gov\.rw\/course\/view\.php\?id=492)$/);
    assert.match(listing.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(listing.required.length);
  }
  assert.deepEqual(opportunitiesFor({ skills:[] }).matches,[]);
});

test('saved skills return only hits, with gaps for the selected programme and no cross-account reads', async () => {
  const { t, me } = await student();
  await me.mutation(api.studentProfiles.finishInterview,{answers:interview});
  await me.mutation(api.studentProfiles.saveSkills,{skills:['English','Google Docs','WhatsApp','Google Forms']});
  const result = await me.query(api.studentProfiles.opportunities, {});
  assert.equal(result.limited,true);
  assert.equal(result.matches.length,1);
  assert.deepEqual(result.matches[0].matched.sort(),['English','Google Docs','Google Forms','WhatsApp']);
  const selected = await me.query(api.studentProfiles.opportunities,{id:result.matches[0].id});
  assert.deepEqual(selected.matches[0].gaps,['Google Sheets']);
  assert.deepEqual((await me.query(api.studentProfiles.opportunities,{id:'unknown'})).matches,[]);
  assert.equal((await t.query(api.studentProfiles.opportunities,{})).error,'Finish the assessment first.');
  await me.mutation(api.studentProfiles.finishInterview,{answers:{...interview,stage:['in-tertiary'],field:['education']}});
  await me.mutation(api.studentProfiles.saveSkills,{skills:['English','Research','Communication','WhatsApp','Google Docs']});
  assert.deepEqual((await me.query(api.studentProfiles.opportunities,{})).matches.map(m=>m.id).sort(),['bridge-volunteer','nar-internship']);
});

test('sparse data stays sparse and similarly named skills do not count', () => {
  const fake = { id:'test-only', country:'RW',required:['Java','Team work','Design'],preferred:[] };
  const profile = {skills:['JavaScript',' TEAM  work ', 'team work','Design']};
  for (const index of [[],[{...fake,country:'US'}],[{...fake, required:[]}]]) {
    assert.deepEqual(opportunitiesFor(profile, undefined, index),{limited:true,matches:[]});
  }
  const {matches} = opportunitiesFor(profile,undefined,[fake]);
  assert.deepEqual(matches[0].matched,['Team work','Design']);
  assert.deepEqual(matches[0].gaps,['Java']);
});
