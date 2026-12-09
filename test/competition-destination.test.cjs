const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

const source = fs.readFileSync(require.resolve('../src/utils/competitionDestination.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const result = { exports: {} };
new Function('exports', 'module', code)(result.exports, result);
const { competitionDestination } = result.exports;

test('competition links preserve country and use the tier query consumed by the league screen', () => {
  assert.equal(competitionDestination({ id: '2', tier: 3, competition_type: 'DOMESTIC_LEAGUE', type: 'CUP' }, '65'), '/competitions/league?tier=3&countryId=65');
});

test('national teams and youth cups open their own formats instead of continental club or domestic knockout views', () => {
  assert.equal(competitionDestination({ id: '12', competition_type: 'CONTINENTAL_NATIONAL' }), '/competitions/international?id=12');
  assert.equal(competitionDestination({ id: '13', type: 'DOMESTIC_YOUTH_CUP' }), '/competitions/youth?id=13');
  assert.equal(competitionDestination({ id: '8', competition_type: 'CONTINENTAL_CLUB_C1' }), '/competitions/continental?id=8');
  assert.equal(competitionDestination({ id: '7', competition_type: 'DOMESTIC_SUPER_CUP', type: 'CONTINENTAL' }), '/competitions/cup?id=7');
});
