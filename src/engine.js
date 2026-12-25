// PFC27 original match simulation core.
// Rendering and input are deliberately kept outside this module.
export class FootballMatch {
  constructor({ duration = 300, difficulty = 1, home = 'Home', away = 'Away' } = {}) {
    this.duration = duration;
    this.difficulty = difficulty;
    this.teams = [home, away];
    this.clock = 0;
    this.score = [0, 0];
    this.phase = 'playing';
    this.events = [];
    this.pendingEvents = [];
    this.players = [];
    const shape = [[8,50],[23,18],[23,39],[23,61],[23,82],[40,28],[40,50],[40,72],[62,18],[62,50],[62,82]];
    for (let team = 0; team < 2; team++) {
      shape.forEach(([x,y], index) => this.players.push({
        id: team * 11 + index, team, index,
        x: team ? 100-x : x, y: team ? 100-y : y,
        homeX: team ? 100-x : x, homeY: team ? 100-y : y,
        pace: 14 + (index % 4) * 1.5, stamina: 100, hasBall: false
      }));
    }
    this.ball = { x: 50, y: 50, vx: 0, vy: 0, owner: 9 };
    this.players[9].hasBall = true;
    this.emit('kickoff', 'Матч начался');
  }

  emit(type, text) {
    const event = { type, text, time: this.clock };
    this.events.push(event);
    this.pendingEvents.push(event);
    if (this.events.length > 30) this.events.shift();
  }

  get owner() {
    return this.ball.owner < 0 ? null : this.players[this.ball.owner];
  }

  nearest(x, y, team) {
    return this.players.filter(p => p.team === team)
      .reduce((best, p) => {
        const d = Math.hypot(p.x-x, p.y-y);
        return !best || d < best.distance ? { player: p, distance: d } : best;
      }, null);
  }

  giveBall(playerId) {
    if (this.owner) this.owner.hasBall = false;
    this.ball.owner = playerId;
    if (playerId >= 0) {
      const p = this.players[playerId];
      p.hasBall = true;
      this.ball.x = p.x + (p.team ? -1.2 : 1.2);
      this.ball.y = p.y;
    }
  }

  movePlayer(playerId, dx, dy, sprint = false, dt = 1/60) {
    const p = this.players[playerId];
    if (!p || p.team !== 0 || this.phase !== 'playing') return;
    const length = Math.hypot(dx, dy) || 1;
    const speed = p.pace * (sprint && p.stamina > 0 ? 1.55 : 1);
    p.x = this.clamp(p.x + dx/length * speed * dt, 2, 98);
    p.y = this.clamp(p.y + dy/length * speed * dt, 3, 97);
    p.stamina = this.clamp(p.stamina - (sprint ? 12 : 1.2) * dt, 0, 100);
    if (this.owner?.id === playerId) {
      this.ball.x = p.x + 1.4;
      this.ball.y = p.y + 1;
    }
  }

  pass(playerId, targetId, through = false, lofted = false) {
    const p = this.players[playerId], target = this.players[targetId];
    if (!p || !target || this.ball.owner !== playerId || p.team !== target.team) return false;
    this.giveBall(-1);
    const lead = through ? 7 : 0;
    const dx = target.x + lead - p.x, dy = target.y - p.y;
    const power = lofted ? 1.25 : 1;
    this.ball.vx = dx * 1.05 * power;
    this.ball.vy = dy * 1.05 * power;
    this.passTarget = targetId;
    this.emit(lofted ? 'cross' : through ? 'through-pass' : 'pass',
      lofted ? 'Навес в штрафную' : through ? 'Передача вразрез' : 'Короткий пас');
    return true;
  }

  shoot(playerId, power = 1, finesse = false) {
    const p = this.players[playerId];
    if (!p || p.team !== 0 || this.ball.owner !== playerId) return false;
    const goalY = 50 + (Math.random() - .5) * (finesse ? 13 : 24);
    this.giveBall(-1);
    this.ball.vx = (15 + 8 * this.clamp(power, .2, 1)) * (1 - (p.x/180));
    this.ball.vy = (goalY - p.y) * (finesse ? .28 : .48);
    this.emit('shot', 'Удар по воротам');
    return true;
  }

  tackle(playerId) {
    const p = this.players[playerId], owner = this.owner;
    if (!p || p.team !== 0 || !owner || owner.team === 0) return false;
    const distance = Math.hypot(p.x-owner.x, p.y-owner.y);
    if (distance > 5.5) return false;
    const chance = this.clamp(.82 - distance*.08 + (p.stamina/100)*.12, .12, .9);
    if (Math.random() <= chance) {
      this.giveBall(playerId);
      this.emit('tackle', 'Чистый отбор — мяч возвращён');
      return true;
    }
    this.emit('missed-tackle', 'Соперник ушёл от отбора');
    return false;
  }

  step(dt) {
    if (this.phase !== 'playing') return;
    dt = this.clamp(dt, 0, .05);
    this.clock += dt;
    if (this.clock >= this.duration) {
      this.clock = this.duration;
      this.phase = 'finished';
      this.emit('full-time', 'Финальный свисток');
      return;
    }
    const b = this.ball, owner = this.owner;
    if (owner?.team === 1) this.opponentDecision(owner, dt);
    if (b.owner < 0) {
      b.x += b.vx * dt; b.y += b.vy * dt;
      const drag = Math.pow(.16, dt);
      b.vx *= drag; b.vy *= drag;
      if (b.y < 3 || b.y > 97) { b.y = this.clamp(b.y,3,97); b.vy *= -.65; }
      if (b.x >= 99 && b.y > 42 && b.y < 58) this.goal(0);
      else if (b.x <= 1 && b.y > 42 && b.y < 58) this.goal(1);
      else {
        b.x = this.clamp(b.x, 1, 99);
        const home = this.nearest(b.x,b.y,0), away = this.nearest(b.x,b.y,1);
        if (home.distance < 2.2) this.giveBall(home.player.id);
        else if (away.distance < 2.2) this.giveBall(away.player.id);
      }
    }
    this.players.forEach(p => {
      if (p.id === b.owner) return;
      let tx = p.homeX, ty = p.homeY;
      if (p.team === 1 && owner?.team === 0) {
        tx = this.clamp(b.x - 9, 8, 92);
        ty = this.clamp(b.y + (p.index % 2 ? 8 : -8), 8, 92);
      }
      const dx = tx-p.x, dy = ty-p.y, d = Math.hypot(dx,dy);
      if (d > .5) { const step = Math.min(d, p.pace*.35*dt); p.x += dx/d*step; p.y += dy/d*step; }
    });
  }

  opponentDecision(p, dt) {
    const target = this.nearest(p.x,p.y,0)?.player;
    if (target) {
      const dx = target.x-p.x, dy = target.y-p.y, d = Math.hypot(dx,dy) || 1;
      if (d < 4 && Math.random() < this.difficulty * dt * .45) {
        const receiver = this.players.find(q => q.team === 1 && q.id !== p.id && q.index > 5);
        if (receiver) {
          this.giveBall(-1);
          this.ball.vx = (receiver.x-p.x)*.75;
          this.ball.vy = (receiver.y-p.y)*.75;
          this.emit('opponent-pass','Соперник отдал передачу');
        }
      } else {
        p.x += dx/d*p.pace*.55*dt;
        p.y += dy/d*p.pace*.55*dt;
      }
    }
  }

  goal(team) {
    this.score[team]++;
    this.emit('goal', team === 0 ? 'ГОЛ! Твоя команда забивает' : 'Гол соперника');
    this.players.forEach(p => {
      const [x,y] = [[8,50],[23,18],[23,39],[23,61],[23,82],[40,28],[40,50],[40,72],[62,18],[62,50],[62,82]][p.index];
      p.x = p.team ? 100-x : x; p.y = p.team ? 100-y : y;
    });
    this.giveBall(team === 0 ? 9 : 20);
    this.ball.x = 50; this.ball.y = 50;
  }

  clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
}
