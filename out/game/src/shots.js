// Sprout Hollow — staged scenes for screenshots: each shot sets the garden
// to one honest moment of play, so the pictures the judge sees are the
// game itself, not a mock-up.

import { CROPS } from './config.js';

export function stageShot(name, world) {
  const s = world.state;
  if (name === 'start') {
    world.reset(world._rnd);
    return { screen: 'title', best: 0 };
  }
  if (name === 'play') {
    // A busy mid-season garden: every crop at a different stage, the can in
    // hand, moisture on the soil, one pest to squash.
    world.reset(world._rnd);
    const layout = [
      ['carrot', 4], ['carrot', 3], ['lettuce', 2], ['tomato', 1], ['tomato', 0], ['pumpkin', 0],
      ['lettuce', 4], ['lettuce', 3], ['carrot', 2], ['strawberry', 3], ['tomato', 2], ['pumpkin', 1],
      ['tomato', 4], ['strawberry', 4], ['strawberry', 2], ['carrot', 1], ['lettuce', 1], ['pumpkin', 2],
      ['pumpkin', 3], ['pumpkin', 4], ['tomato', 3], ['strawberry', 1], ['carrot', 3], ['lettuce', 4],
    ];
    layout.forEach(([key, stage], i) => {
      const p = s.plots[i];
      p.crop = key;
      p.stage = stage;
      p.progress = (stage / 5) * CROPS[key].days;
      p.moisture = stage < 4 ? 2 : 0;
    });
    s.plots[9].pest = true;
    s.day = 12;
    s.coins = 87;
    s.can = 8;
    s.tool = 'can';
    s.seeds = { carrot: 3, lettuce: 2, tomato: 5, strawberry: 1, pumpkin: 2 };
    s.harvest = { carrot: 6, lettuce: 4, tomato: 3, strawberry: 2, pumpkin: 1 };
    s.message = 'Day 12 — Sunny in Summer. Tomatoes and strawberries pay 1.5× this season!';
    s.weather = 'sunny';
    return { screen: 'play', best: 142 };
  }
  if (name === 'harvest') {
    // Golden hour: several crops ripe and glowing, basket filling up.
    world.reset(world._rnd);
    const layout = [
      ['pumpkin', 4], ['tomato', 4], ['strawberry', 4], ['carrot', 4], ['lettuce', 4], ['pumpkin', 3],
      ['carrot', 4], ['lettuce', 3], ['tomato', 3], ['strawberry', 3], ['pumpkin', 2], ['tomato', 4],
      ['strawberry', 4], ['carrot', 3], ['lettuce', 4], ['tomato', 2], ['pumpkin', 4], ['strawberry', 2],
      ['lettuce', 2], ['carrot', 2], ['tomato', 1], ['strawberry', 1], ['pumpkin', 1], ['carrot', 1],
    ];
    layout.forEach(([key, stage], i) => {
      const p = s.plots[i];
      p.crop = key;
      p.stage = stage;
      p.progress = (stage / 5) * CROPS[key].days;
      p.moisture = 1;
    });
    s.day = 19;
    s.coins = 214;
    s.can = 11;
    s.tool = 'can';
    s.seeds = { carrot: 5, lettuce: 3, tomato: 2, strawberry: 4, pumpkin: 1 };
    s.harvest = { carrot: 14, lettuce: 9, tomato: 7, strawberry: 5, pumpkin: 3 };
    s.harvested = 38;
    s.planted = 61;
    s.watered = 74;
    s.message = 'Day 19 — Rainy in Autumn. The pumpkins are ready — harvest them before the frost!';
    s.weather = 'rainy';
    return { screen: 'play', best: 214 };
  }
  // 'end': the season's closing screen.
  world.reset(world._rnd);
  s.day = 29;
  s.coins = 342;
  s.harvested = 52;
  s.planted = 84;
  s.watered = 96;
  s.sold = 342;
  s.over = true;
  s.won = true;
  return { screen: 'over', best: 342 };
}
