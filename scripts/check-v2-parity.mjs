import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const target = fileURLToPath(new URL('..', import.meta.url));
const reference = path.resolve(target, '../footballChampion_FEv2');
const presentationChanges = new Map([
  ['src/layouts/GameLayout.tsx', 'Responsive sidebar and skip link'],
  ['src/components/shell/GameSidebar.tsx', 'Mobile drawer with focus management'],
  ['src/components/shell/GameTopBar.tsx', 'Mobile navigation trigger'],
  ['src/components/auth/AuthLayout.tsx', 'New authentication presentation'],
  ['src/components/DashboardView.tsx', 'Dashboard layout and retry state'],
  ['src/components/dashboard/ClubHero.tsx', 'Compact club heading'],
  ['src/components/dashboard/CompetitionBoard.tsx', 'Preserve correct youth and national-team destinations'],
]);

function files(root, directory) {
  return fs.readdirSync(path.join(root, directory), { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => path.relative(root, path.join(entry.parentPath, entry.name)).replaceAll('\\', '/'));
}
const text = file => fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n').trimEnd();
const problems = [];
let sourceCount = 0, assetCount = 0, presentationCount = 0;
for (const relative of files(reference, 'src')) {
  const destination = path.join(target, relative);
  if (!fs.existsSync(destination)) { problems.push(`Missing source: ${relative}`); continue; }
  if (!/\.(tsx?|css)$/.test(relative)) continue;
  if (relative.endsWith('.css')) continue;
  const same = text(destination) === text(path.join(reference, relative));
  if (same) sourceCount++;
  else if (presentationChanges.has(relative)) presentationCount++;
  else problems.push(`Feature diverged: ${relative}`);
}
for (const relative of files(reference, 'public')) {
  const destination = path.join(target, relative);
  if (!fs.existsSync(destination)) problems.push(`Missing asset: ${relative}`);
  else if (!fs.readFileSync(destination).equals(fs.readFileSync(path.join(reference, relative)))) problems.push(`Asset differs: ${relative}`);
  else assetCount++;
}
const routePaths = root => [...text(path.join(root, 'src/App.tsx')).matchAll(/path="([^"]+)"/g)].map(match => match[1]);
const expectedRoutes = routePaths(reference), actualRoutes = routePaths(target);
for (const route of expectedRoutes) if (!actualRoutes.includes(route)) problems.push(`Missing route: ${route}`);
console.log(JSON.stringify({ reference: 'footballChampion_FEv2', identicalFeatureModules: sourceCount, reviewedPresentationChanges: presentationCount, verifiedAssets: assetCount, routes: expectedRoutes.length, problems }, null, 2));
if (problems.length) process.exitCode = 1;
