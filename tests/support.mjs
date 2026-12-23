import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
import { convexTest } from 'convex-test';
const { default: schema } = require('../convex/schema.ts');
export { api } from '../convex/_generated/api.js';

export const interview = {
  stage:['finished-s6'], track:['mpc'], enjoyed:['clubs'], 'good-day':['plan'],
  'asked-for':['homework'], setting:['small-team'], commitment:['short'], money:['covered'],
  device:['phone-only'], place:['kigali'], motives:['serve-community'], risk:['salaried'],
};

export async function student() {
  const t = convexTest(schema, {
    './_generated/server.js': async () => require('../convex/_generated/server.js'),
    './studentProfiles.ts': async () => require('../convex/studentProfiles.ts'),
    './assessments.ts': async () => require('../convex/assessments.ts'),
    './users.ts': async () => require('../convex/users.ts'),
  });
  const tokenIdentifier = 'test-student';
  await t.run(ctx => ctx.db.insert('users',{tokenIdentifier, role:'student',email:'test@example.invalid',firstName:'Test',lastName:'Only',createdAt:0}));
  return { t, me:t.withIdentity({ tokenIdentifier }) };
}
