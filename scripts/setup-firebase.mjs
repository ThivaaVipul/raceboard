// Sets up the Firebase project behind friend rooms, on your own Google account:
//   a new project, a Realtime Database in Singapore, the rules in database.rules.json, sign-in without an
//   account, and a web app. Everything stays on the free plan. Run it again if it stops: it carries on.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERSION = '15.38.0', REGION = 'asia-southeast1';
const root = dirname(dirname(fileURLToPath(import.meta.url))), tools = process.env.FIREBASE_TOOLS_DIR || join(root, 'node_modules', '.firebase-setup');
process.chdir(root);
const stop = why => { console.error(`\nStopped: ${why}\nNothing is broken. You can run this again and it will carry on.`); process.exit(1); };
if (+process.versions.node.split('.')[0] < 20) stop(`this needs Node 20 or newer, and you have ${process.version}.`);

const lib = join(tools, 'node_modules', 'firebase-tools', 'lib');
if (!existsSync(lib)) {
  console.log('Getting the Firebase tool. This can take a minute.');
  mkdirSync(tools, { recursive: true }); writeFileSync(join(tools, 'package.json'), '{"private":true}');
  if (spawnSync('npm', ['install', '--silent', '--no-audit', '--no-fund', `firebase-tools@${VERSION}`], { cwd: tools, stdio: 'inherit', shell: process.platform === 'win32' }).status) stop('the Firebase tool could not be downloaded.');
}
const need = createRequire(join(lib, 'index.js')), load = path => need(join(lib, path));
const run = (args, quiet) => {
  rmSync('firebase-debug.log', { force: true });
  const r = spawnSync(process.execPath, [join(lib, 'bin', 'firebase.js'), ...args], { stdio: quiet ? ['inherit', 'pipe', 'inherit'] : 'inherit', encoding: 'utf8' });
  return { ok: r.status === 0, out: r.stdout || '' };
};
const reason = () => { // the tool keeps Google's own words in its log
  const log = existsSync('firebase-debug.log') ? readFileSync('firebase-debug.log', 'utf8') : '';
  const last = re => [...log.matchAll(re)].pop()?.[1];
  const said = last(/"message":\s*("(?:[^"\\]|\\.)*")/g);
  const why = said ? JSON.parse(said) : last(/HTTP Error: (.+)/g) || last(/error from fetch\(.*\): (.+)/g) || last(/FirebaseError: (.+)/g);
  if (/terms of service|\btos\b/i.test(why)) return `Google says: ${why}\nOpen https://console.cloud.google.com/ with this account, agree to the terms (it is free, no card), then run this again.`;
  if (/quota/i.test(why)) return `Google says: ${why}\nThis account has as many projects as Google allows it.`;
  return why ? `Google says: ${why}` : 'It gave no reason. The details are in firebase-debug.log.';
};
const patiently = async (what, tries, job) => { // a brand-new project needs a moment before each part answers
  for (let i = 1; ; i++) {
    try { return await job(); } catch (e) {
      if (i === tries) stop(`${what} did not work. ${e.message || e}`);
      console.log(`${what}: not ready yet, trying again.`); await new Promise(r => setTimeout(r, +process.env.SETUP_WAIT || 8000));
    }
  }
};

// 1. your Google account
const auth = load('auth');
if (!auth.getGlobalDefaultAccount()) {
  console.log('\nSign in with the Google account that should own the project.');
  if (!run(['login', ...(process.env.CLOUD_SHELL ? ['--no-localhost'] : [])]).ok) stop('the sign-in was not finished.');
}
const probe = run(['login:list', '--json'], true), email = probe.out.match(/"email":\s*"([^"]+)"/)?.[1];
if (!email) stop('no Google account is signed in.');
console.log(`\nUsing ${email}`);

// 2. the project, remembered in .firebaserc
const saved = existsSync('.firebaserc') ? JSON.parse(readFileSync('.firebaserc', 'utf8')).projects?.default : null;
const project = saved || 'raceboard-' + Math.random().toString(36).slice(2, 8).padEnd(6, '0');
if (saved) console.log(`Carrying on with the project ${project}`);
else {
  if (!run(['projects:create', project, '--display-name', 'Raceboard', '--non-interactive']).ok) stop(`the project was not created. ${reason()}`);
  writeFileSync('.firebaserc', JSON.stringify({ projects: { default: project } }, null, 2) + '\n');
}

// 3. the database. The tool can only make the first one by asking questions, so this calls the same functions.
const options = { project, projectId: project, nonInteractive: true, cwd: root }, account = load('auth').getGlobalDefaultAccount() || JSON.parse(run(['login:list', '--json'], true).out).result[0];
auth.setActiveAccount(options, account);
await load('requireAuth').requireAuth(options);
const { getDefaultDatabaseInstance } = load('getDefaultDatabaseInstance'), db = load('management/database');
await patiently('The database', 6, async () => {
  if (await getDefaultDatabaseInstance(project)) return;
  await load('ensureApiEnabled').ensure(project, load('api').rtdbManagementOrigin(), 'database', true);
  await db.createInstance(project, `${project}-default-rtdb`, REGION, db.DatabaseInstanceType.DEFAULT_DATABASE);
});
await patiently('The database', 8, async () => { if (!await getDefaultDatabaseInstance(project)) throw new Error('It was created but does not show up yet.'); });

// 4. sign-in without an account (this also makes the web app), then the rules
await patiently('Sign-in', 4, () => { if (!run(['deploy', '--only', 'auth', '--project', project, '--non-interactive']).ok) throw new Error(reason()); });
await patiently('The rules', 4, () => { if (!run(['deploy', '--only', 'database', '--project', project, '--non-interactive']).ok) throw new Error(reason()); });

// 5. the public settings the game needs
const sdk = await patiently('The settings', 4, () => {
  const { out } = run(['apps:sdkconfig', 'WEB', '--project', project, '--json', '--non-interactive'], true), c = JSON.parse(out).result?.sdkConfig;
  if (!c?.databaseURL) throw new Error('The database address is not in them yet.');
  return c;
});
const live = Object.fromEntries(['apiKey', 'authDomain', 'databaseURL', 'projectId', 'appId'].map(k => [k, sdk[k]]));
const file = join(root, 'src', 'config.js'), before = readFileSync(file, 'utf8');
writeFileSync(file, before.replace(/const live = (null|\{[\s\S]*?\n\});/, () => `const live = ${JSON.stringify(live, null, 2)};`));
console.log(`\nDone. Copy everything between the lines and paste it to Claude, or commit src/config.js yourself.\n----------\n${JSON.stringify(live, null, 2)}\n----------`);
