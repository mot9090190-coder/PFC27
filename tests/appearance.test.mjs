import test from 'node:test';
import assert from 'node:assert/strict';
import { importedRosters } from '../src/data/imported-rosters.js';
import { setAppearanceDatabase, getAppearanceProfileCounts } from '../src/animation.js';

test('each supported season has at least 300 named player appearance profiles', () => {
  const counts = setAppearanceDatabase(importedRosters);
  for (const season of ['2007/08', '2016/17', '2026/27']) {
    assert.ok(counts[season] >= 300, `${season} has only ${counts[season]} profiles`);
  }
  assert.deepEqual(getAppearanceProfileCounts(), counts);
});
