import test from 'node:test';
import assert from 'node:assert/strict';
import { appearanceProfiles } from './appearance-profiles.js';

test('PFC27 contains 300 distinct player identity profiles for every supported season', () => {
  for (const season of ['2007/08', '2016/17', '2026/27']) {
    const profiles = appearanceProfiles[season];
    assert.equal(profiles.length, 300, season + ' profile count');
    assert.equal(new Set(profiles.map(p => p.name.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase())).size, 300, season + ' unique identities');
    for (const player of profiles) {
      assert.ok(player.name && player.club && player.profile, season + ' complete profile');
      for (const key of ['hair','beard','skin','build','style','face','hairTone','bodyType','headShape','hairLength','heightCode']) {
        assert.ok(Number.isInteger(player.profile[key]), season + ' ' + player.name + ' missing ' + key);
      }
    }
  }
});
