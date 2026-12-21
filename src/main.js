import { Game } from './game/game.js';
import { VIEW_W, VIEW_H } from './game/rooms.js';
import { initAudio, setMuted, isMuted, playMusicRegion } from './core/audio.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

function resize() {
  const scale = Math.max(1, Math.floor(Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H)));
  canvas.style.width = `${VIEW_W * scale}px`;
  canvas.style.height = `${VIEW_H * scale}px`;
}
window.addEventListener('resize', resize);
resize();

const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  jump: false,
  jumpPressed: false,
  attack: false,
  attackPressed: false,
  upPressed: false,
  dash: false,
  dashPressed: false,
  menu: false,
  menuPressed: false,
  downPressed: false,
  ability: false,
  abilityPressed: false,
  heal: false,
  healPressed: false,
};

const KEY_MAP = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'jump',
  KeyZ: 'jump',
  KeyX: 'attack',
  KeyJ: 'attack',
  KeyC: 'dash',
  ShiftLeft: 'dash',
  KeyI: 'menu',
  Tab: 'menu',
  KeyV: 'ability',
  KeyB: 'heal',
};

let audioStarted = false;
window.addEventListener('keydown', (ev) => {
  if (!audioStarted) {
    audioStarted = true;
    initAudio();
    playMusicRegion(game.room.region);
  }
  if (ev.code === 'KeyM') setMuted(!isMuted());
  const action = KEY_MAP[ev.code];
  if (!action) return;
  ev.preventDefault();
  if (!input[action]) {
    if (action === 'jump') input.jumpPressed = true;
    if (action === 'attack') input.attackPressed = true;
    if (action === 'up') input.upPressed = true;
    if (action === 'dash') input.dashPressed = true;
    if (action === 'menu') input.menuPressed = true;
    if (action === 'down') input.downPressed = true;
    if (action === 'ability') input.abilityPressed = true;
    if (action === 'heal') input.healPressed = true;
  }
  input[action] = true;
});

window.addEventListener('keyup', (ev) => {
  const action = KEY_MAP[ev.code];
  if (!action) return;
  input[action] = false;
});

function pollGamepad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const pad = pads && pads[0];
  if (!pad) return;
  const axisX = pad.axes[0] || 0;
  const axisY = pad.axes[1] || 0;
  input.left = input.left || axisX < -0.4 || pad.buttons[14]?.pressed;
  input.right = input.right || axisX > 0.4 || pad.buttons[15]?.pressed;
  input.up = input.up || axisY < -0.4 || pad.buttons[12]?.pressed;
  input.down = input.down || axisY > 0.4 || pad.buttons[13]?.pressed;
  const jump = pad.buttons[0]?.pressed;
  const attack = pad.buttons[2]?.pressed;
  const dash = pad.buttons[1]?.pressed;
  const ability = pad.buttons[3]?.pressed;
  if (jump && !input.jump) input.jumpPressed = true;
  if (attack && !input.attack) input.attackPressed = true;
  if (dash && !input.dash) input.dashPressed = true;
  if (ability && !input.ability) input.abilityPressed = true;
  input.jump = input.jump || jump;
  input.attack = input.attack || attack;
  input.dash = input.dash || dash;
  input.ability = input.ability || ability;
}

const game = new Game();
const STEP = 1 / 60;
let acc = 0;
let last = performance.now();

function frame(now) {
  acc += Math.min(0.25, (now - last) / 1000);
  last = now;
  pollGamepad();
  while (acc >= STEP) {
    game.update(STEP, input);
    acc -= STEP;
    input.jumpPressed = false;
    input.attackPressed = false;
    input.upPressed = false;
    input.dashPressed = false;
    input.menuPressed = false;
    input.downPressed = false;
    input.abilityPressed = false;
    input.healPressed = false;
  }
  game.draw(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
