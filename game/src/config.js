// Sprout Hollow — tuning constants: crops, seasons, prices, layout.
// Every number here is the game's own balance, written for this entry.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Fixed simulation step (seconds) and the localStorage key for the best season.
export const STEP = 1 / 60;
export const BEST_KEY = 'sprout-hollow-best';

// One in-game day lasts this long in real seconds before it ends on its own.
export const DAY_SECONDS = 75;

// The season is 28 days long: four seasons of seven days each.
export const DAYS_PER_SEASON = 7;
export const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const TOTAL_DAYS = 28;

// Coins needed by the last day to call the season a triumph.
export const COIN_GOAL = 300;

// Starting purse and seed stock.
export const START_COINS = 20;
export const START_SEEDS = { carrot: 4, lettuce: 4, tomato: 2, strawberry: 2, pumpkin: 1 };

// A crop: days it takes to ripen, what one harvest sells for, which season
// loves it (grows one day faster there) and which season pays extra for it.
export const CROPS = {
  carrot:     { name: 'Carrot',     days: 2, price: 6,  seedCost: 2, season: 0, colour: '#ff7f2a', leaf: '#3f9e4d' },
  lettuce:    { name: 'Lettuce',    days: 2, price: 5,  seedCost: 2, season: 0, colour: '#7ed957', leaf: '#4da64d' },
  tomato:     { name: 'Tomato',     days: 3, price: 12, seedCost: 4, season: 1, colour: '#e33e2b', leaf: '#2f7d32' },
  strawberry: { name: 'Strawberry', days: 4, price: 18, seedCost: 5, season: 1, colour: '#ff4d6d', leaf: '#2f7d32' },
  pumpkin:    { name: 'Pumpkin',    days: 5, price: 30, seedCost: 8, season: 2, colour: '#ff8c1a', leaf: '#3f9e4d' },
};
export const CROP_ORDER = ['carrot', 'lettuce', 'tomato', 'strawberry', 'pumpkin'];

// Growth stages a crop passes through, in order.
export const STAGES = ['seed', 'sprout', 'growing', 'mature', 'ready'];

// The garden: four beds, six plots each.
export const BEDS = 4;
export const PLOTS_PER_BED = 6;
export const PLOT_W = 96;
export const PLOT_H = 84;
export const BED_GAP_X = 36;
export const BED_GAP_Y = 26;
export const GARDEN_X = 60;
export const GARDEN_Y = 168;

// A watering can holds this many splashes before it must be refilled at the pond.
export const CAN_CAPACITY = 12;

// Weather kinds, rolled fresh each morning.
export const WEATHER = {
  sunny:  { name: 'Sunny',  growth: 1.0, waters: false, chance: 0.5 },
  cloudy: { name: 'Cloudy', growth: 0.9, waters: false, chance: 0.25 },
  rainy:  { name: 'Rainy',  growth: 1.1, waters: true,  chance: 0.25 },
};
