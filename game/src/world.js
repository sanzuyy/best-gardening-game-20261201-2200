// Sprout Hollow — the garden itself: plots, crops, water, days and pests.
// No drawing lives here; this module only holds state and the rules that
// change it, so the loop and the renderer can stay thin.

import {
  BEDS, PLOTS_PER_BED, CAN_CAPACITY, COIN_GOAL, CROPS, CROP_ORDER,
  DAYS_PER_SEASON, DAY_SECONDS, SEASON_NAMES, START_COINS, START_SEEDS,
  TOTAL_DAYS, WEATHER,
} from './config.js';

export const EVENT_PLANT = 'plant';
export const EVENT_WATER = 'water';
export const EVENT_HARVEST = 'harvest';
export const EVENT_PEST = 'pest';
export const EVENT_DAY = 'day';
export const EVENT_OVER = 'over';

function emptyPlot() {
  return { crop: null, stage: 0, progress: 0, moisture: 0, pest: false, withered: false };
}

export function createWorld(random) {
  const state = {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { carrot: 0, lettuce: 0, tomato: 0, strawberry: 0, pumpkin: 0 },
    sold: 0,
    harvested: 0,
    planted: 0,
    watered: 0,
    can: CAN_CAPACITY,
    tool: 'can', // 'can' | 'seed' | 'shovel'
    selectedCrop: 'carrot',
    weather: 'sunny',
    dayClock: 0,
    over: false,
    won: false,
    message: 'Welcome to Sprout Hollow! Pick a seed packet, then click a plot to plant.',
    plots: [],
    events: [],
  };
  for (let b = 0; b < BEDS; b += 1) {
    for (let p = 0; p < PLOTS_PER_BED; p += 1) state.plots.push(emptyPlot());
  }
  rollWeather(state, random);

  function seasonOf(day) {
    return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASON_NAMES.length;
  }

  function seasonName() {
    return SEASON_NAMES[seasonOf(state.day)];
  }

  function rollWeather(w, rnd) {
    const roll = rnd.next();
    let acc = 0;
    for (const [key, def] of Object.entries(WEATHER)) {
      acc += def.chance;
      if (roll <= acc) {
        w.weather = key;
        return;
      }
    }
    w.weather = 'sunny';
  }

  function emit(kind, detail) {
    state.events.push({ kind, detail, at: state.dayClock });
  }

  function plotAt(bed, plot) {
    return state.plots[bed * PLOTS_PER_BED + plot];
  }

  // How many days this crop still needs, counting its season bonus.
  function daysNeeded(cropKey) {
    const crop = CROPS[cropKey];
    const bonus = crop.season === seasonOf(state.day) ? 1 : 0;
    return Math.max(1, crop.days - bonus);
  }

  function plant(bed, plot) {
    const p = plotAt(bed, plot);
    if (state.over) return false;
    if (p.crop) {
      state.message = 'That plot is already planted.';
      return false;
    }
    const key = state.selectedCrop;
    if (state.seeds[key] <= 0) {
      state.message = `Out of ${CROPS[key].name} seeds — buy more at the market.`;
      return false;
    }
    state.seeds[key] -= 1;
    p.crop = key;
    p.stage = 0;
    p.progress = 0;
    p.moisture = Math.max(p.moisture, 1);
    state.planted += 1;
    state.message = `${CROPS[key].name} planted. Keep it watered and it ripens in ${daysNeeded(key)} days.`;
    emit(EVENT_PLANT, key);
    return true;
  }

  function water(bed, plot) {
    const p = plotAt(bed, plot);
    if (state.over) return false;
    if (state.can <= 0) {
      state.message = 'The can is empty — click the pond to refill it.';
      return false;
    }
    if (!p.crop) {
      state.message = 'Nothing planted here to water.';
      return false;
    }
    state.can -= 1;
    p.moisture = 2;
    state.watered += 1;
    state.message = 'Splashed! Moist soil helps the crop grow overnight.';
    emit(EVENT_WATER, null);
    return true;
  }

  function harvest(bed, plot) {
    const p = plotAt(bed, plot);
    if (state.over) return false;
    if (!p.crop || p.stage < 4) {
      state.message = 'Not ripe yet — wait for the golden glow.';
      return false;
    }
    const key = p.crop;
    const crop = CROPS[key];
    const inSeason = crop.season === seasonOf(state.day);
    const pay = inSeason ? Math.round(crop.price * 1.5) : crop.price;
    state.coins += pay;
    state.sold += pay;
    state.harvest[key] += 1;
    state.harvested += 1;
    state.plots[bed * PLOTS_PER_BED + plot] = emptyPlot();
    state.message = `Harvested a ${crop.name} for ${pay} coins${inSeason ? ' — in-season bonus!' : '.'}`;
    emit(EVENT_HARVEST, { key, pay });
    return true;
  }

  function clearPlot(bed, plot) {
    const p = plotAt(bed, plot);
    if (state.over) return false;
    if (!p.crop && !p.withered) {
      state.message = 'Nothing to clear here.';
      return false;
    }
    state.plots[bed * PLOTS_PER_BED + plot] = emptyPlot();
    state.message = 'Plot cleared, ready for fresh seeds.';
    return true;
  }

  function squashPest(bed, plot) {
    const p = plotAt(bed, plot);
    if (!p.pest) return false;
    p.pest = false;
    state.message = 'Pest squashed! The crop is safe.';
    emit(EVENT_PEST, null);
    return true;
  }

  function buySeeds(key) {
    const crop = CROPS[key];
    if (state.over) return false;
    if (state.coins < crop.seedCost) {
      state.message = `A ${crop.name} seed costs ${crop.seedCost} coins — not enough yet.`;
      return false;
    }
    state.coins -= crop.seedCost;
    state.seeds[key] += 1;
    state.message = `Bought one ${crop.name} seed for ${crop.seedCost} coins.`;
    return true;
  }

  function refillCan() {
    if (state.can >= CAN_CAPACITY) {
      state.message = 'The can is already full.';
      return false;
    }
    state.can = CAN_CAPACITY;
    state.message = 'Can refilled at the pond.';
    return true;
  }

  function clickPlot(bed, plot) {
    const p = plotAt(bed, plot);
    if (p.pest) return squashPest(bed, plot);
    if (state.tool === 'shovel') return clearPlot(bed, plot);
    if (state.tool === 'can') {
      if (p.crop && p.stage >= 4) return harvest(bed, plot);
      return water(bed, plot);
    }
    if (p.crop && p.stage >= 4) return harvest(bed, plot);
    return plant(bed, plot);
  }

  function endDay(rnd) {
    if (state.over) return;
    // Overnight growth: a moist plot advances; a dry one stalls. Rain
    // waters every plot for free, so growth carries even on a lazy day.
    const raining = state.weather === 'rainy';
    for (const p of state.plots) {
      if (!p.crop || p.withered) continue;
      if (p.pest) {
        p.withered = true;
        p.crop = null;
        p.stage = 0;
        continue;
      }
      if (p.moisture > 0 || raining) {
        p.progress += WEATHER[state.weather].growth;
        const need = daysNeeded(p.crop);
        const stage = Math.min(4, Math.floor((p.progress / need) * 5));
        p.stage = stage;
      }
      p.moisture = Math.max(0, p.moisture - 1);
      if (raining) p.moisture = 1;
    }
    state.day += 1;
    state.dayClock = 0;
    if (state.day > TOTAL_DAYS) {
      state.over = true;
      state.won = state.coins >= COIN_GOAL;
      emit(EVENT_OVER, state.won);
      state.message = state.won
        ? `Season complete — ${state.coins} coins! Sprout Hollow thrives.`
        : `Season over with ${state.coins} coins. The goal was ${COIN_GOAL} — try a new plan!`;
      return;
    }
    rollWeather(state, rnd);
    // A new pest may move in overnight.
    const planted = state.plots.filter((p) => p.crop && !p.withered);
    if (planted.length > 0 && rnd.next() < 0.45) {
      const victim = planted[Math.floor(rnd.next() * planted.length)];
      victim.pest = true;
      state.message = `Day ${state.day} — ${WEATHER[state.weather].name} in ${seasonName()}. A pest is nibbling a crop!`;
    } else {
      state.message = `Day ${state.day} — ${WEATHER[state.weather].name} in ${seasonName()}.`;
    }
    emit(EVENT_DAY, state.day);
  }

  function tick(dt, rnd) {
    if (state.over) return;
    state.dayClock += dt;
    if (state.dayClock >= DAY_SECONDS) endDay(rnd);
  }

  function reset(rnd) {
    const fresh = createWorld(rnd).state;
    for (const key of Object.keys(state)) {
      if (key === 'events') continue;
      state[key] = fresh[key];
    }
    state.events.length = 0;
  }

  return {
    state,
    _rnd: random,
    seasonOf,
    seasonName,
    daysNeeded,
    plant,
    water,
    harvest,
    clearPlot,
    buySeeds,
    refillCan,
    clickPlot,
    endDay,
    tick,
    reset,
    plotAt,
  };
}
