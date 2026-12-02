// Sprout Hollow — boot and the one loop: read input every frame, advance
// the world in fixed 1/60 s steps, paint what is there. The game moves
// between four screens: title, play, paused and season over.
//
// ?seed=N fixes the weather and pest rolls. ?shot=start|play|harvest|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_HARVEST, EVENT_OVER, EVENT_PEST, EVENT_PLANT, EVENT_WATER } from './world.js';
import { ACTION_CONFIRM, ACTION_END_DAY, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { createSound } from './sound.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
const world = createWorld(random);
const renderer = createRenderer(canvas);
const sound = createSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

// Drain the world's event queue into sounds and announcements.
function drainEvents() {
  const s = world.state;
  while (s.events.length > 0) {
    const e = s.events.shift();
    if (e.kind === EVENT_PLANT) sound.plant();
    else if (e.kind === EVENT_WATER) sound.water();
    else if (e.kind === EVENT_HARVEST) { sound.harvest(); sound.coin(); }
    else if (e.kind === EVENT_PEST) sound.pest();
    else if (e.kind === EVENT_OVER) sound.over();
    else sound.day();
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset(random);
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Plant seeds, water them, harvest when ripe.');
  }

  function endSeason() {
    screen = SCREEN_OVER;
    if (world.state.coins > best) {
      best = world.state.coins;
      saveBest(best);
    }
    announce(`Season over. ${world.state.coins} coins. Best ${best}.`);
  }

  const input = createInput(canvas, {
    hover(point) {
      renderer.setHover(point);
    },
    click(point) {
      if (screen === SCREEN_TITLE) { startGame(); return; }
      if (screen === SCREEN_OVER) { startGame(); return; }
      if (screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; return; }
      const s = world.state;
      const plot = renderer.plotAtPoint(point.x, point.y);
      if (plot) {
        if (world.clickPlot(plot.bed, plot.plot)) drainEvents();
        return;
      }
      const packet = renderer.packetAtPoint(point.x, point.y);
      if (packet) {
        s.selectedCrop = packet;
        s.tool = 'seed';
        s.message = `Selected ${packet} seeds — click a plot to plant.`;
        return;
      }
      const tool = renderer.toolAtPoint(point.x, point.y);
      if (tool) {
        s.tool = tool;
        s.message = tool === 'can' ? 'Watering can in hand — click a planted plot.'
          : tool === 'seed' ? 'Seed tool in hand — click a plot to plant.'
          : 'Shovel in hand — click a plot to clear it.';
        return;
      }
      if (renderer.pondAt(point.x, point.y)) { world.refillCan(); return; }
      if (renderer.endDayAt(point.x, point.y)) {
        world.endDay(random);
        drainEvents();
        if (s.over) endSeason();
      }
    },
    crop(key) {
      const s = world.state;
      if (screen !== SCREEN_PLAY) return;
      s.selectedCrop = key;
      s.tool = 'seed';
    },
    tool(id) {
      if (screen !== SCREEN_PLAY) return;
      world.state.tool = id;
    },
    action(name) {
      if (name === ACTION_CONFIRM) {
        if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      } else if (name === ACTION_PAUSE) {
        if (screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
        else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
      } else if (name === ACTION_END_DAY) {
        if (screen === SCREEN_PLAY) {
          world.endDay(random);
          drainEvents();
          if (world.state.over) endSeason();
        }
      } else if (name === ACTION_MUTE) {
        const on = sound.toggle();
        world.state.message = on ? 'Sound on.' : 'Sound off.';
      }
    },
  });

  // Expose a small handle for headless play-tests.
  window.__sprout = {
    state: world.state,
    clickPlot: (b, p) => world.clickPlot(b, p),
    endDay: () => world.endDay(random),
    start: startGame,
  };

  function frame(now) {
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= STEP) {
        world.tick(STEP, random);
        accumulator -= STEP;
      }
      drainEvents();
      if (world.state.over) endSeason();
    }
    renderer.draw(world.state, screen, best);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
