import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { act, createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import { getFunctionName } from 'convex/server';
import { interview } from './support.mjs';

const require = createRequire(import.meta.url);
const user = { id:'student', publicMetadata:{} };
const auth = { isAuthenticated:false, isLoading:false };
const router = { push:assert.fail, replace:assert.fail };
let account, store, root, container;
const path = { answers:structuredClone(interview), resultId:null };

// Stub the external session and connection, but run the real page effects.
function stub(name, exports) {
  const id = require.resolve(name);
  require.cache[id] = { id, filename:id, loaded:true, exports };
}
stub('@clerk/nextjs', { useUser:()=>({ user, isSignedIn:true, isLoaded:true }) });
stub('next/navigation', { usePathname:()=>window.location.pathname, useRouter:()=>router });
stub('convex/react', {
  useConvexAuth:()=>auth,
  useMutation:fn=>getFunctionName(fn)==='users:store' ? store : assert.fail,
  useQuery:(fn,args)=>args==='skip' ? undefined : getFunctionName(fn)==='users:current' ? account : path,
});
const { UserSyncProvider } = require('../app/UserSyncProvider.tsx');
const Interview = require('../app/interview/page.tsx').default;

beforeEach(()=>{
  const dom = new JSDOM('<div id="app"></div>', {url:'https://pave.test/'});
  globalThis.window = dom.window;
  globalThis.document = window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.getElementById('app');
  root = createRoot(container);
  account = null;
  store = async()=>{};
  auth.isAuthenticated = false;
});
afterEach(async()=>{
  await act(()=>root.unmount());
  window.close();
  delete globalThis.window;
  delete globalThis.document;
  delete globalThis.IS_REACT_ACT_ENVIRONMENT;
});

async function visit(url, page=h('h1',null,'Page content')) {
  window.history.replaceState(null,'',url);
  await act(async()=>{ root.render(h(UserSyncProvider,null,page)); });
}

test('public pages and sign-in stay visible through pending and failed account sync',async()=>{
  await visit('/careers');
  assert.equal(container.textContent,'Page content');
  auth.isAuthenticated = true;
  store = async()=>{ throw Error('Rejected'); };
  await visit('/sign-in');
  assert.equal(container.textContent,'Page content');
  await visit('/');
  assert.equal(container.textContent,'Page content');
});

test('only account pages wait, with a retry after a rejected save',async()=>{
  await visit('/auth-redirect');
  assert.equal(container.textContent,'');
  auth.isAuthenticated = true;
  let attempts = 0;
  store = async()=>{
    if (++attempts === 1) throw Error('Rejected');
    account = {hasPaths:true};
  };
  await visit('/assessment/results');
  assert.match(container.textContent,/Try again/);
  await act(async()=>{ container.querySelector('button').click(); });
  assert.equal(attempts,2);
  await visit('/assessment/results');
  assert.equal(container.textContent,'Page content');
});

test('a signed-in retake opens empty at the first question and preserves the saved result',async()=>{
  auth.isAuthenticated = true;
  account = {hasPaths:true};
  await visit('/interview?retake=1',h(Interview));
  assert.match(container.textContent,/1 of \d+Where are you right now/);
  assert.equal(container.querySelector('[aria-pressed="true"]'),null);
  assert.equal(container.querySelector('button:last-child:disabled')?.textContent,'Continue');
  await act(async()=>{
    container.querySelector('[aria-pressed]').click();
    await new Promise(resolve=>window.setTimeout(resolve,250));
  });
  assert.deepEqual(path.answers,interview);
  assert.equal(path.answers.stage[0],'finished-s6');
});


test('a local retake also leaves the previous result intact while answering',async()=>{
  const { saveAnswers, loadAnswers } = require('../lib/pave/storage.ts');
  auth.isAuthenticated = true;
  account = {role:'student'};
  saveAnswers(interview,user.id);
  await visit('/interview?retake=1',h(Interview));
  assert.equal(container.querySelector('[aria-pressed="true"]'),null);
  await act(async()=>{
    container.querySelector('[aria-pressed]').click();
    await new Promise(resolve=>window.setTimeout(resolve,250));
  });
  assert.deepEqual(loadAnswers(user.id),interview);
});
