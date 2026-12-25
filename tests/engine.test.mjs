import test from 'node:test';
import assert from 'node:assert/strict';
import { FootballMatch } from '../src/engine.js';
import { season2026_27, getStartingXI, validateSeasonDatabase } from '../src/data/season-2026-27.js';
import { season2025_26, getStartingXI2025_26, validateSeason2025_26 } from '../src/data/season-2025-26.js';
import { season2016_17, getStartingXI2016_17, validateSeason2016_17 } from '../src/data/season-2016-17.js';
import { leagueCatalog, clubsForSeason } from '../src/data/leagues.js';
import { importedRosters, importedSeasonClubs, importedLeagueNames } from '../src/data/imported-rosters.js';
import { chooseStartingXI } from '../src/tactics.js';
import { ANIMATION_LIBRARY, ANIMATION_COUNTS } from '../src/animation.js';
import { clubLogoUrl } from '../src/data/club-logos.js';

test('creates two complete teams and starts with a kickoff owner', () => {
  const match = new FootballMatch();
  assert.equal(match.players.length, 22);
  assert.equal(match.score.length, 2);
  assert.equal(match.owner.id, 9);
  assert.equal(match.events[0].type, 'kickoff');
});

test('moves only the controlled home player and keeps the ball attached', () => {
  const match = new FootballMatch();
  const player = match.players[9];
  const startX = player.x;
  match.movePlayer(player.id, 1, 0, false, 0.1);
  assert.ok(player.x > startX);
  assert.equal(match.ball.owner, player.id);
  assert.ok(match.ball.x > player.x);
  const away = match.players[20];
  const awayX = away.x;
  match.movePlayer(away.id, -1, 0, false, 0.1);
  assert.equal(away.x, awayX);
});

test('passes the ball to a teammate and emits a typed event', () => {
  const match = new FootballMatch();
  const owner = match.owner;
  const teammate = match.players[6];
  assert.equal(match.pass(owner.id, teammate.id, true, false), true);
  assert.equal(match.ball.owner, -1);
  assert.notEqual(match.ball.vx, 0);
  assert.equal(match.pendingEvents.at(-1).type, 'through-pass');
});

test('supports shots toward opposite goals for both teams', () => {
  const match = new FootballMatch();
  assert.equal(match.shoot(9), true);
  assert.ok(match.ball.vx > 0, 'home team attacks to the right');
  match.giveBall(20);
  assert.equal(match.shoot(20), true);
  assert.ok(match.ball.vx < 0, 'away team attacks to the left');
});

test('consumes time and ends at configured duration', () => {
  const match = new FootballMatch({ duration: 0.1 });
  match.step(0.05);
  assert.equal(match.phase, 'playing');
  match.step(0.05);
  assert.equal(match.phase, 'finished');
  assert.equal(match.events.at(-1).type, 'full-time');
});

test('pending event queue remains independent from the visible event history', () => {
  const match = new FootballMatch();
  for (let i = 0; i < 50; i++) match.emit('test', String(i));
  assert.equal(match.events.length, 40);
  assert.ok(match.pendingEvents.length >= 50);
});

test('AI match simulation keeps every player and ball coordinate finite', () => {
  const match = new FootballMatch({ difficulty: 2 });
  for (let i = 0; i < 160; i++) match.step(0.05);
  for (const player of match.players) {
    assert.ok(Number.isFinite(player.x));
    assert.ok(Number.isFinite(player.y));
    assert.ok(player.x >= 2 && player.x <= 98);
    assert.ok(player.y >= 3 && player.y <= 97);
  }
  assert.ok(Number.isFinite(match.ball.x));
  assert.ok(Number.isFinite(match.ball.y));
});

test('a central shot can travel to goal and update the score', () => {
  const match = new FootballMatch();
  const originalRandom = Math.random;
  let calls = 0;
  Math.random = () => (++calls === 1 ? 0.5 : 0.99);
  try {
    assert.equal(match.shoot(9, 1, false), true);
    for (let i = 0; i < 60 && match.score[0] === 0 && match.phase === 'playing'; i++) {
      match.step(0.05);
    }
    assert.equal(match.score[0], 1);
    assert.ok(match.events.some(event => event.type === 'goal'));
  } finally {
    Math.random = originalRandom;
  }
});

test('2026/27 roster pack passes integrity checks and can form an XI', () => {
  const validation = validateSeasonDatabase(season2026_27);
  assert.equal(validation.valid, true, validation.issues.join('; '));
  assert.equal(season2026_27.clubs.length, 6);
  for (const club of season2026_27.clubs) {
    const xi = getStartingXI(club.name);
    assert.equal(xi.length, 11, club.name + ' must provide a full starting XI');
    assert.equal(new Set(xi.map(player => player.number)).size, 11);
  }
});

test('2025/26 historical roster pack passes validation and provides starting XIs', () => {
  const validation = validateSeason2025_26(season2025_26);
  assert.equal(validation.valid, true, validation.issues.join('; '));
  assert.equal(season2025_26.clubs.length, 6);
  for (const club of season2025_26.clubs) {
    const xi = getStartingXI2025_26(club.name);
    assert.equal(xi.length, 11, club.name + ' must provide a full starting XI');
    assert.equal(new Set(xi.map(player => player.name)).size, 11);
  }
});


test('2016/17 historical pack validates and forms starting XIs', () => {
  const validation = validateSeason2016_17(season2016_17);
  assert.equal(validation.valid, true, validation.issues.join('; '));
  assert.equal(season2016_17.clubs.length, 6);
  for (const club of season2016_17.clubs) {
    assert.equal(getStartingXI2016_17(club.name).length, 11, club.name);
  }
});

test('league catalogue includes all requested regions and historical club lists', () => {
  assert.equal(leagueCatalog.length, 14);
  for (const id of ['eng','esp','ger','ita','fra','tur','ned','rus','kaz','ukr','chn','mls','ksa','bra']) {
    assert.ok(clubsForSeason(id,'2026/27').length >= 6, id);
    assert.ok(clubsForSeason(id,'2016/17').length >= 6, id);
  }
});

test('FUZ mode enables the elite-team ruleset', () => {
  const match = new FootballMatch({ fuzMode: true });
  assert.equal(match.fuzMode, true);
  const player = match.players[9];
  const startX = player.x;
  match.movePlayer(player.id, 1, 0, true, 0.1);
  assert.ok(player.x > startX);
});

test('multiplayer mode lets the away player be controlled by the remote side', () => {
  const match = new FootballMatch({ multiplayer: true });
  const away = match.players[20];
  const startX = away.x;
  match.movePlayerForTeam(away.id, -1, 0, false, 0.1, 1);
  assert.ok(away.x < startX);
  match.giveBall(away.id);
  const carrierX = away.x;
  match.step(0.05);
  assert.equal(away.x, carrierX, 'away carrier is not replaced by single-player AI');
});


test('defending goalkeeper tracks the ball laterally along the goal line', () => {
  const match = new FootballMatch();
  const awayKeeper = match.players[11];
  const startY = awayKeeper.y;
  match.ball.y = 90;
  match.step(0.05);
  assert.ok(awayKeeper.y > startY, 'keeper should shift toward the ball');
  assert.ok(awayKeeper.y <= 63, 'keeper stays inside the goal-mouth tracking range');
});

test('player spacing gently resolves overlapping outfield players', () => {
  const match = new FootballMatch();
  const a = match.players[5], b = match.players[6];
  a.x = 40; a.y = 50; b.x = 40.2; b.y = 50;
  match.resolvePlayerSpacing(1 / 30);
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 0.2);
  assert.ok(match.players.every(p => p.x >= 2 && p.x <= 98 && p.y >= 3 && p.y <= 97));
});

test('supports selectable tactical formations with eleven valid player positions', () => {
  for (const formation of ['4-3-3','4-4-2','3-5-2','4-2-3-1']) {
    const match = new FootballMatch({ formation });
    assert.equal(match.shape.length, 11);
    assert.equal(match.formation, formation);
    assert.ok(match.shape.every(([x,y]) => x >= 0 && x <= 100 && y >= 0 && y <= 100));
  }
});


test('home goalkeeper remains on the goal line while teammates attack', () => {
  const match = new FootballMatch();
  const keeper = match.players[0];
  const startX = keeper.x;
  match.ball.y = 90;
  for (let i = 0; i < 20; i++) match.step(0.05);
  assert.ok(Math.abs(keeper.x - startX) < 0.01);
  assert.ok(keeper.y <= 61 && keeper.y >= 39);
});


test('FC27 snapshot imports all discovered competitions and complete current squads', () => {
  const dynamicCompetitionIds = Object.keys(importedLeagueNames);
  const currentSeasonClubs = importedSeasonClubs['2026/27'];
  const currentSeasonRosters = importedRosters['2026/27'];
  const clubCount = Object.values(currentSeasonClubs).reduce((sum, clubs) => sum + clubs.length, 0);
  const playerCount = Object.values(currentSeasonRosters).reduce((sum, roster) => sum + roster.length, 0);
  assert.ok(dynamicCompetitionIds.length >= 35, 'all FC27 additional competitions are retained');
  assert.ok(clubCount >= 650, 'current-season database contains the full imported club set');
  assert.ok(playerCount >= 18000, 'current-season database contains the full imported player set');
  for (const id of dynamicCompetitionIds) {
    assert.ok(currentSeasonClubs[id]?.length > 0, id + ' must have clubs');
    assert.ok(leagueCatalog.every(league => league.id !== id), 'main.js adds dynamic leagues at runtime');
  }
});

test('tactics builds a balanced eleven from imported position codes', () => {
  const players = [
    ...Array.from({length:2},(_,i)=>({name:'GK '+i,position:'GK',rating:80+i})),
    ...['LB','CB','CB','RB','LWB','RWB'].map((position,i)=>({name:'DEF '+i,position,rating:80+i})),
    ...['CDM','CM','CM','CAM','LM','RM'].map((position,i)=>({name:'MID '+i,position,rating:80+i})),
    ...['ST','ST','LW','RW','CF','SS'].map((position,i)=>({name:'FWD '+i,position,rating:80+i}))
  ];
  const xi=chooseStartingXI(players);
  assert.equal(xi.length,11);
  assert.equal(xi.filter(p=>p.position==='GK').length,1);
  assert.equal(xi.filter(p=>['LB','CB','RB','LWB','RWB'].includes(p.position)).length,4);
  assert.equal(xi.filter(p=>['CDM','CM','CAM','LM','RM'].includes(p.position)).length,3);
  assert.equal(xi.filter(p=>['ST','LW','RW','SS'].includes(p.position)).length,3);
  assert.equal(new Set(xi.map(p=>p.name)).size,11);
});

test('Messi preview animation panel exposes the current real clip library', () => {
  assert.equal(ANIMATION_LIBRARY.length,300);
  assert.deepEqual(ANIMATION_COUNTS,{total:300,actions:120,feints:80,celebrations:100});
});

test('authentic club crest lookup handles canonical and imported club names', () => {
  assert.match(clubLogoUrl('Liverpool','ENG'),/Liverpool_FC\.svg/);
  assert.match(clubLogoUrl('Manchester City','INT'),/Manchester_City\.svg/);
  assert.match(clubLogoUrl('Barcelona','ESP'),/Barcelona\.svg/);
});
