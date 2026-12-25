// PFC27 original match simulation core.
export class FootballMatch {
  constructor({ duration = 300, difficulty = 1, home = 'Home', away = 'Away', fuzMode = false, multiplayer = false, formation = '4-3-3' } = {}) {
    this.duration = duration;
    this.difficulty = difficulty;
    this.fuzMode = Boolean(fuzMode);
    this.multiplayer = Boolean(multiplayer);
    this.formation = formation;
    this.teams = [home, away];
    this.clock = 0;
    this.score = [0, 0];
    this.phase = 'playing';
    this.events = [];
    this.pendingEvents = [];
    this.players = [];
    this.aiClock = 0;
    this.passTarget = null;
    this.shotCooldown = 0;
    const formations = {
      '4-3-3': [[8,50],[23,18],[23,39],[23,61],[23,82],[40,28],[40,50],[40,72],[62,18],[62,50],[62,82]],
      '4-4-2': [[8,50],[23,15],[23,38],[23,62],[23,85],[43,15],[43,38],[43,62],[43,85],[68,36],[68,64]],
      '3-5-2': [[8,50],[24,20],[24,50],[24,80],[43,10],[43,30],[43,50],[43,70],[43,90],[68,38],[68,62]],
      '4-2-3-1': [[8,50],[23,15],[23,38],[23,62],[23,85],[39,36],[39,64],[59,18],[61,50],[59,82],[77,50]]
    };
    this.shape = formations[formation] || formations['4-3-3'];
    for (let team = 0; team < 2; team++) {
      this.shape.forEach(([x,y], index) => this.players.push({
        id: team * 11 + index, team, index,
        x: team ? 100-x : x, y: team ? 100-y : y,
        homeX: team ? 100-x : x, homeY: team ? 100-y : y,
        pace: 14 + (index % 4) * 1.5, stamina: 100, hasBall: false, vx: 0, vy: 0,
        actionCooldown: 0
      }));
    }
    this.ball = { x: 50, y: 50, vx: 0, vy: 0, owner: 9, height: 0, vz: 0, headerCooldown: 0, shot: false };
    this.players[9].hasBall = true;
    this.emit('kickoff', 'Матч начался');
  }

  emit(type, text, data = {}) {
    const event = { type, text, time: this.clock, ...data };
    this.events.push(event);
    this.pendingEvents.push(event);
    if (this.events.length > 40) this.events.shift();
  }

  get owner() { return this.ball.owner < 0 ? null : this.players[this.ball.owner]; }

  nearest(x, y, team) {
    return this.players.filter(p => p.team === team).reduce((best, p) => {
      const distance = Math.hypot(p.x-x, p.y-y);
      return !best || distance < best.distance ? { player: p, distance } : best;
    }, null);
  }

  nearestTeammate(player, forwardOnly = false) {
    return this.players.filter(p => p.team === player.team && p.id !== player.id)
      .filter(p => !forwardOnly || (player.team === 0 ? p.x > player.x + 3 : p.x < player.x - 3))
      .sort((a,b) => Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0] || null;
  }

  giveBall(playerId) {
    if (this.owner) this.owner.hasBall = false;
    this.ball.owner = playerId;
    this.ball.shot = false;
    this.ball.vx = 0; this.ball.vy = 0; this.passTarget = null;
    if (playerId >= 0) {
      const p = this.players[playerId];
      p.hasBall = true;
      this.ball.x = p.x + (p.team === 0 ? 1.2 : -1.2);
      this.ball.y = p.y;
    }
  }

  movePlayer(playerId, dx, dy, sprint = false, dt = 1/60) {
    return this.movePlayerForTeam(playerId,dx,dy,sprint,dt,0);
  }

  movePlayerForTeam(playerId, dx, dy, sprint = false, dt = 1/60, allowedTeam = 0) {
    const p = this.players[playerId];
    if (!p || p.team !== allowedTeam || this.phase !== 'playing') return;
    const length = Math.hypot(dx, dy);
    const canSprint = sprint && p.stamina > 0;
    const speed = p.pace * (canSprint ? 1.55 : 1) * (this.fuzMode?1.12:1);
    const targetVx = length < .001 ? 0 : dx/length*speed;
    const targetVy = length < .001 ? 0 : dy/length*speed;
    const acceleration = p.pace * 5.5;
    const approach = (value,target,maxDelta)=>value+this.clamp(target-value,-maxDelta,maxDelta);
    p.vx=approach(p.vx||0,targetVx,acceleration*dt);
    p.vy=approach(p.vy||0,targetVy,acceleration*dt);
    p.x = this.clamp(p.x + p.vx * dt, 2, 98);
    p.y = this.clamp(p.y + p.vy * dt, 3, 97);
    p.stamina = this.clamp(p.stamina - (canSprint ? 13 : -5) * dt, 0, 100);
    if (this.owner?.id === playerId) {
      this.ball.x = p.x + (p.team === 0 ? 1.4 : -1.4);
      this.ball.y = p.y + .8;
    }
  }

  pass(playerId, targetId, through = false, lofted = false) {
    const p = this.players[playerId], target = this.players[targetId];
    if (!p || !target || this.ball.owner !== playerId || p.team !== target.team) return false;
    this.giveBall(-1);
    this.ball.x=p.x+(p.team===0?1.2:-1.2);
    this.ball.y=p.y;
    let receiver=target;
    if(this.fuzMode&&p.team===0){
      receiver=this.players.filter(q=>q.team===0&&q.id!==p.id).sort((a,b)=>{
        const score=q=>(q.x-p.x)*.8-Math.abs(q.y-p.y)*.18-Math.hypot(q.x-p.x,q.y-p.y)*.12;
        return score(b)-score(a);
      })[0]||target;
    }
    const lead = through ? (p.team === 0 ? (this.fuzMode?10:6) : -6) : 0;
    const dx = receiver.x + lead - this.ball.x, dy = receiver.y - this.ball.y;
    const distance = Math.hypot(dx,dy);
    const travel = this.clamp(distance / (lofted ? 31 : 43), .28, 1.35);
    this.ball.vx = dx / travel;
    this.ball.vy = dy / travel;
    this.ball.vz = lofted ? 8 : 0;
    this.passTarget = receiver.id;
    this.emit(lofted ? 'cross' : through ? 'through-pass' : 'pass',
      lofted ? 'Навес в штрафную' : through ? 'Передача вразрез' : 'Короткий пас',
      { playerId, targetId: receiver.id });
    return true;
  }

  shoot(playerId, power = 1, finesse = false) {
    const p = this.players[playerId];
    if (!p || this.ball.owner !== playerId || this.phase !== 'playing') return false;
    const direction = p.team === 0 ? 1 : -1;
    const goalX = p.team === 0 ? 100 : 0;
    const goalY = this.fuzMode && p.team===0 ? 50 + (Math.random()-.5)*1.2 : 50 + (Math.random() - .5) * (finesse ? 12 : 24);
    this.giveBall(-1);
    this.ball.x=p.x+(direction*1.4);
    this.ball.y=p.y;
    const distance = Math.max(1, Math.abs(goalX-this.ball.x));
    const travel = this.clamp(distance / (28 + 10*this.clamp(power,.2,1)), .5, 2.2);
    this.ball.vx = direction * distance / travel;
    this.ball.vy = (goalY-p.y) / travel;
    this.ball.vz = finesse ? 1.5 : 2.4;
    this.ball.shot = true;
    this.shotCooldown = .5;
    this.emit('shot', 'Удар по воротам', { playerId, team: p.team, goalY });
    return true;
  }

  tackle(playerId) {
    const p = this.players[playerId], owner = this.owner;
    if (!p || !owner || owner.team === p.team) return false;
    const distance = Math.hypot(p.x-owner.x,p.y-owner.y);
    if (distance > 5.5 || p.actionCooldown > 0) return false;
    p.actionCooldown = .55;
    const chance = this.fuzMode ? .995 : this.clamp(.78-distance*.075+(p.stamina/100)*.1,.15,.88);
    if (Math.random() <= chance) {
      this.giveBall(playerId);
      this.emit('tackle','Чистый отбор — мяч возвращён',{playerId,targetId:owner.id});
      return true;
    }
    this.emit('missed-tackle','Соперник ушёл от отбора',{playerId,targetId:owner.id});
    return false;
  }

  opponentDecision(p, dt) {
    p.actionCooldown = Math.max(0,p.actionCooldown-dt);
    const direction = p.team === 0 ? 1 : -1;
    const defenders = this.players.filter(q => q.team !== p.team);
    const pressure = defenders.map(q=>({p:q,d:Math.hypot(q.x-p.x,q.y-p.y)})).sort((a,b)=>a.d-b.d)[0];
    const goalDistance = Math.abs((p.team===0?100:0)-p.x);
    const chanceFactor = this.difficulty >= 3 ? 1.5 : this.difficulty >= 2 ? 1.25 : this.difficulty <= 0 ? .72 : 1;
    if (goalDistance < 27 && p.actionCooldown <= 0 && Math.random() < dt * .75 * chanceFactor) {
      this.shoot(p.id,.72+Math.random()*.25,Math.random()<.25);
      p.actionCooldown = 1.1;
      return;
    }
    if (pressure && pressure.d < 4.5 && p.actionCooldown <= 0 && Math.random() < dt * .8 * chanceFactor) {
      const receiver = this.nearestTeammate(p,true) || this.nearestTeammate(p,false);
      if (receiver) {
        this.pass(p.id,receiver.id,Math.random()<.35,false);
        p.actionCooldown = .7;
        return;
      }
    }
    if (pressure && pressure.d < 2.8 && Math.random() < dt*.45) {
      this.emit('opponent-feint','Соперник пытается обыграть защитника',{playerId:p.id});
    }
    const targetX = p.x + direction * Math.min(7,goalDistance*.18);
    const targetY = this.clamp(p.y+(50-p.y)*.12,8,92);
    const dx=targetX-p.x,dy=targetY-p.y,d=Math.hypot(dx,dy)||1;
    const targetSpeed=p.pace*.42;
    const targetVx=dx/d*targetSpeed,targetVy=dy/d*targetSpeed,accel=p.pace*3.8*dt;
    p.vx=(p.vx||0)+this.clamp(targetVx-(p.vx||0),-accel,accel);
    p.vy=(p.vy||0)+this.clamp(targetVy-(p.vy||0),-accel,accel);
    p.x=this.clamp(p.x+p.vx*dt,2,98);
    p.y=this.clamp(p.y+p.vy*dt,3,97);
    this.ball.x=p.x+(p.team===0?1.4:-1.4);this.ball.y=p.y;
  }

  step(dt) {
    if (this.phase !== 'playing') return;
    dt=this.clamp(dt,0,.05);
    this.clock+=dt;
    this.players.forEach(p=>{p.actionCooldown=Math.max(0,p.actionCooldown-dt);if(p.team===0)p.stamina=this.clamp(p.stamina+(this.fuzMode?12:2.4)*dt,0,100);});
    if (this.clock>=this.duration) {
      this.clock=this.duration;this.phase='finished';this.emit('full-time','Финальный свисток');return;
    }
    const b=this.ball, owner=this.owner;
    b.headerCooldown=Math.max(0,b.headerCooldown-dt);
    if (owner?.team===1&&!this.multiplayer) this.opponentDecision(owner,dt);
    else if (owner?.team===0) {
      // Opponents close passing lanes and pressure the carrier without teleporting.
      const nearestDefender=this.nearest(owner.x,owner.y,1)?.player;
      if(nearestDefender){
        const dx=owner.x-nearestDefender.x,dy=owner.y-nearestDefender.y,d=Math.hypot(dx,dy)||1;
        const step=nearestDefender.pace*.28*dt;
        nearestDefender.x=this.clamp(nearestDefender.x+dx/d*step,2,98);
        nearestDefender.y=this.clamp(nearestDefender.y+dy/d*step,3,97);
      }
    }

    if (b.owner<0) {
      b.x+=b.vx*dt;b.y+=b.vy*dt;
      b.vz-=18*dt;b.height=Math.max(0,b.height+b.vz*dt);
      if(b.height===0&&b.vz<0)b.vz=0;
      const drag=Math.pow(.92,dt);b.vx*=drag;b.vy*=drag;
      if(b.y<3||b.y>97){b.y=this.clamp(b.y,3,97);b.vy*=-.58;}
      const goalCrossed=(b.x>=98&&b.y>42&&b.y<58)||(b.x<=2&&b.y>42&&b.y<58);
      if(goalCrossed){
        const defendingTeam=b.x>=98?1:0,keeper=this.players[defendingTeam*11];
        const keeperDistance=Math.abs(keeper.y-b.y);
        const saveChance=this.fuzMode&&defendingTeam===0?.995:this.clamp(.58-keeperDistance*.035+(keeper.stamina/100)*.12,.12,.78);
        if(keeperDistance<8&&Math.random()<saveChance){
          this.giveBall(keeper.id);this.emit('save','Вратарь отражает удар',{keeperId:keeper.id});
        }else this.goal(defendingTeam===1?0:1);
      }else{
        b.x=this.clamp(b.x,1,99);
        const home=this.nearest(b.x,b.y,0),away=this.nearest(b.x,b.y,1);
        const nearest=home.distance<=away.distance?home:away;
        if(b.height>1.1&&nearest.distance<2.8&&b.headerCooldown<=0){
          const headerPlayer=nearest.player;
          const direction=headerPlayer.team===0?1:-1;
          const targetX=headerPlayer.team===0?100:0;
          const goalSide=Math.abs(targetX-headerPlayer.x)<28;
          b.vx=direction*(goalSide?17:10);
          b.vy=(50-headerPlayer.y)*(goalSide?.22:.12);
          b.vz=goalSide?2.5:1.2;
          b.height=1.15;b.headerCooldown=.48;
          this.emit('header','Игра головой',{playerId:headerPlayer.id,team:headerPlayer.team});
        }else if(nearest.distance<2.1&&b.height<1.1){
          const nearby=nearest.player;
          const goalX=nearby.team===1?100:0;
          const keeperShot=b.shot&&nearby.index===0&&Math.abs(goalX-b.x)<10&&
            (nearby.team===1?b.vx>0:b.vx<0);
          if(keeperShot){
            const keeperDistance=Math.abs(nearby.y-b.y);
            const saveChance=this.fuzMode&&nearby.team===0?.995:this.clamp(.58-keeperDistance*.035+(nearby.stamina/100)*.12,.12,.78);
            if(Math.random()<saveChance){
              this.giveBall(nearby.id);
              this.emit('save','Вратарь отражает удар',{keeperId:nearby.id});
            }
          }else if(!b.shot){
            this.giveBall(nearby.id);
            this.emit('recovery','Подбор мяча',{playerId:nearby.id});
          }
        }
      }
    }

    this.resolvePlayerSpacing(dt);
    this.players.forEach(p=>{
      if(p.id===this.ball.owner)return;
      const carrier=this.owner;
      let tx=p.homeX,ty=p.homeY;
      if(p.index===0 && (!carrier || carrier.team!==p.team)){tx=p.homeX;ty=this.clamp(b.y,37,63);}
      else if(carrier){
        const isDefending=p.team!==carrier.team;
        if(isDefending){
          tx=this.clamp(this.ball.x+(p.team===0? -8:8),8,92);
          ty=this.clamp(this.ball.y+(p.index%2?7:-7),8,92);
          if(p.team===0&&p.id===this.players.filter(q=>q.team===0).sort((a,b)=>Math.hypot(a.x-this.ball.x,a.y-this.ball.y)-Math.hypot(b.x-this.ball.x,b.y-this.ball.y))[0]?.id) {
            tx=this.ball.x;ty=this.ball.y;
          }
        }else{
          tx=this.clamp(p.homeX+(carrier.team===0?7:-7),5,95);
          ty=this.clamp(p.homeY+(this.ball.y-50)*.08,5,95);
        }
      }
      const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);
      if(d>.6){
        const speed=p.index===0?7:p.pace*(this.fuzMode&&p.team===0?.52:.34);
        const ax=p.pace*3.2*dt;
        const tvx=dx/d*speed,tvy=dy/d*speed;
        p.vx=(p.vx||0)+this.clamp(tvx-(p.vx||0),-ax,ax);
        p.vy=(p.vy||0)+this.clamp(tvy-(p.vy||0),-ax,ax);
        const step=Math.min(d,Math.hypot(p.vx,p.vy)*dt);
        p.x=this.clamp(p.x+(p.vx||0)*dt,2,98);p.y=this.clamp(p.y+(p.vy||0)*dt,3,97);
      }else{p.vx=0;p.vy=0;}
    });
  }

  resolvePlayerSpacing(dt) {
    const minDistance = 1.65;
    for (let i = 0; i < this.players.length; i++) {
      const a = this.players[i];
      for (let j = i + 1; j < this.players.length; j++) {
        const b = this.players[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const distance = Math.hypot(dx, dy);
        if (distance < minDistance) {
          const nx = distance > 0.001 ? dx / distance : (a.id < b.id ? 1 : -1);
          const ny = distance > 0.001 ? dy / distance : 0;
          const push = Math.min((minDistance - distance) * 0.22, 0.12) * Math.min(1, dt * 60);
          if (a.id !== this.ball.owner) {
            a.x = this.clamp(a.x - nx * push, 2, 98);
            a.y = this.clamp(a.y - ny * push, 3, 97);
          }
          if (b.id !== this.ball.owner) {
            b.x = this.clamp(b.x + nx * push, 2, 98);
            b.y = this.clamp(b.y + ny * push, 3, 97);
          }
        }
      }
    }
  }

  goal(team) {
    this.score[team]++;
    this.emit('goal',team===0?'ГОЛ! Твоя команда забивает':'Гол соперника',{team});
    this.players.forEach(p=>{
      const [x,y]=this.shape[p.index];p.x=p.team?100-x:x;p.y=p.team?100-y:y;
      p.homeX=p.x;p.homeY=p.y;
    });
    this.ball.height=0;this.ball.vz=0;
    this.giveBall(team===0?9:20);
    this.ball.x=50;this.ball.y=50;
  }

  clamp(value,min,max){return Math.max(min,Math.min(max,value));}
}
