// Procedural pixel footballer sprites and animation state helpers.
const spriteMarkup = '<i class="sprite-shadow"></i><i class="sprite-leg leg-left"></i><i class="sprite-leg leg-right"></i><i class="sprite-boot boot-left"></i><i class="sprite-boot boot-right"></i><i class="sprite-body"></i><i class="sprite-arm arm-left"></i><i class="sprite-arm arm-right"></i><i class="sprite-neck"></i><i class="sprite-head"></i><i class="sprite-hair"></i>';
export function createFootballerSprite(team, index = 0) {
  const el = document.createElement('div');
  el.className = 'footballer ' + (team ? 'team-away' : 'team-home');
  el.innerHTML = spriteMarkup;
  el.dataset.playerIndex = String(index);
  return el;
}
export function updateFootballerAnimation(el, dx, dy, dt, sprinting = false, hasBall = false) {
  if (!el) return;
  const speed = Math.hypot(dx, dy) / Math.max(dt, 0.001);
  const state = speed < 1.8 ? 'idle' : sprinting || speed > 18 ? 'sprint' : 'run';
  el.classList.toggle('is-running', state === 'run');
  el.classList.toggle('is-sprinting', state === 'sprint');
  el.classList.toggle('is-idle', state === 'idle');
  const acting = ['kick','tackle','jump','pass','cross','dive','header'].some(name => el.classList.contains('action-' + name));
  el.classList.toggle('is-dribbling', hasBall && state !== 'idle' && !acting);
  if (Math.abs(dx) + Math.abs(dy) > 0.001) {
    const facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? -90 : 90) : (dy < 0 ? 0 : 180);
    el.style.setProperty('--facing', facing + 'deg');
    el.style.setProperty('--lean', Math.max(-7, Math.min(7, dx * .18)) + 'deg');
  }
}
export function triggerFootballerAction(el, action = 'kick') {
  if (!el) return;
  el.classList.remove('action-kick', 'action-tackle', 'action-jump', 'action-pass', 'action-cross', 'action-dive', 'action-header');
  // Restart the CSS animation without timers.
  void el.offsetWidth;
  el.classList.add('action-' + action);
  el.addEventListener('animationend', () => el.classList.remove('action-' + action), { once: true });
}
