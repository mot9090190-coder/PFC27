// PFC27 animation state controller. Procedural pixel-art body parts are animated in CSS.
const spriteMarkup = '<i class="sprite-shadow"></i><i class="sprite-leg leg-left"></i><i class="sprite-leg leg-right"></i><i class="sprite-boot boot-left"></i><i class="sprite-boot boot-right"></i><i class="sprite-body"></i><i class="sprite-arm arm-left"></i><i class="sprite-arm arm-right"></i><i class="sprite-neck"></i><i class="sprite-head"></i><i class="sprite-hair"></i>';
const ACTIONS = new Set(['kick', 'tackle', 'jump', 'pass', 'cross', 'dive', 'header', 'feint', 'fall']);
const ACTIVE_ACTIONS = [...ACTIONS].map(name => 'action-' + name);

export function createFootballerSprite(team, index = 0) {
  const el = document.createElement('div');
  el.className = 'footballer ' + (team ? 'team-away' : 'team-home') + ' is-idle';
  el.innerHTML = spriteMarkup;
  el.dataset.playerIndex = String(index);
  const skinTones = ['#efc49b','#c98f6b','#a96f50','#e0ad82','#8f5d43','#d69b76'];
  const hairTones = ['#201a18','#35251e','#6b482c','#17191d','#a47b45','#4a3025'];
  const look = (index + (team ? 3 : 0)) % skinTones.length;
  el.dataset.look = String(look);
  el.style.setProperty('--skin', skinTones[look]);
  el.style.setProperty('--hair', hairTones[(look + index % 3) % hairTones.length]);
  el.dataset.direction = team ? 'south' : 'north';
  return el;
}

export function updateFootballerAnimation(el, dx, dy, dt, sprinting = false, hasBall = false) {
  if (!el) return;
  const safeDt = Math.max(dt || 0, 0.001);
  const speed = Math.hypot(dx, dy) / safeDt;
  const state = speed < 1.8 ? 'idle' : sprinting || speed > 18 ? 'sprint' : 'run';
  el.classList.toggle('is-running', state === 'run');
  el.classList.toggle('is-sprinting', state === 'sprint');
  el.classList.toggle('is-idle', state === 'idle');

  const acting = ACTIVE_ACTIONS.some(name => el.classList.contains(name));
  el.classList.toggle('is-dribbling', Boolean(hasBall) && state !== 'idle' && !acting);

  if (Math.abs(dx) + Math.abs(dy) > 0.001) {
    const angle = Math.atan2(dx, -dy) * 180 / Math.PI;
    const directions = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
    const direction = directions[Math.round(((angle + 360) % 360) / 45) % 8];
    el.dataset.direction = direction;
    el.style.setProperty('--facing', angle + 'deg');
    el.style.setProperty('--lean', Math.max(-7, Math.min(7, dx * 0.18)) + 'deg');
  }
}

export function triggerFootballerAction(el, action = 'kick') {
  if (!el || !ACTIONS.has(action)) return;
  // Clear every previous action so two clips cannot fight over the same limbs.
  el.classList.remove(...ACTIVE_ACTIONS);
  void el.offsetWidth;
  const className = 'action-' + action;
  el.classList.add(className);
  const onActionEnd = event => {
    // Ignore limb animation events; wait for the root action clip to finish.
    if (event.target !== el) return;
    el.classList.remove(className);
    el.removeEventListener('animationend', onActionEnd);
  };
  el.addEventListener('animationend', onActionEnd);
}
