// Embergrove — game data: crops, seasons, tools, quests, market.
// Every number here is a design decision: crops pay off on different
// schedules, seasons reward different plantings, and the market moves
// daily so the player must choose what to plant now versus later.

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;

// A crop: id, display name, emoji-free drawn colour, the season it loves,
// days from seed to harvest, water it drinks each day (0-3), seed price,
// sale price, how many fruits one harvest gives, and its growth stages.
export const CROPS = [
  { id: 'radish',    name: 'Radish',    season: 'Spring', days: 2, water: 1, seedPrice: 2,  sellPrice: 6,  yield: 2, leaf: '#7bc96f', fruit: '#e2543e', stages: 3 },
  { id: 'pea',       name: 'Pea Sprout',season: 'Spring', days: 3, water: 1, seedPrice: 3,  sellPrice: 9,  yield: 2, leaf: '#5da24a', fruit: '#8fd14f', stages: 4 },
  { id: 'lettuce',   name: 'Lettuce',   season: 'Spring', days: 3, water: 2, seedPrice: 3,  sellPrice: 10, yield: 1, leaf: '#a8d94e', fruit: '#cde77a', stages: 4 },
  { id: 'strawberry',name: 'Strawberry',season: 'Spring', days: 5, water: 2, seedPrice: 6,  sellPrice: 16, yield: 3, leaf: '#3f7d33', fruit: '#ff4d6d', stages: 5 },
  { id: 'tomato',    name: 'Tomato',    season: 'Summer', days: 5, water: 2, seedPrice: 5,  sellPrice: 15, yield: 3, leaf: '#4a8f3c', fruit: '#ff5330', stages: 5 },
  { id: 'corn',      name: 'Corn',      season: 'Summer', days: 5, water: 2, seedPrice: 4,  sellPrice: 14, yield: 2, leaf: '#6faf3f', fruit: '#ffd23e', stages: 5 },
  { id: 'chilli',    name: 'Chilli',    season: 'Summer', days: 4, water: 1, seedPrice: 4,  sellPrice: 13, yield: 3, leaf: '#3e7d2e', fruit: '#d7263d', stages: 4 },
  { id: 'sunmelon',  name: 'Sunmelon',  season: 'Summer', days: 6, water: 3, seedPrice: 9,  sellPrice: 30, yield: 1, leaf: '#2f6b2a', fruit: '#ffb703', stages: 5 },
  { id: 'carrot',    name: 'Carrot',    season: 'Autumn', days: 4, water: 1, seedPrice: 3,  sellPrice: 11, yield: 2, leaf: '#5da24a', fruit: '#ff8c42', stages: 4 },
  { id: 'cabbage',   name: 'Cabbage',   season: 'Autumn', days: 5, water: 2, seedPrice: 4,  sellPrice: 14, yield: 1, leaf: '#8fce62', fruit: '#b8e986', stages: 4 },
  { id: 'pumpkin',   name: 'Pumpkin',   season: 'Autumn', days: 6, water: 2, seedPrice: 8,  sellPrice: 28, yield: 1, leaf: '#3f7d33', fruit: '#ff7b00', stages: 5 },
  { id: 'moonbean',  name: 'Moonbean',  season: 'Winter', days: 7, water: 1, seedPrice: 12, sellPrice: 42, yield: 2, leaf: '#7a6fd0', fruit: '#c9b8ff', stages: 5 },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Tools on the belt. Each one has a hotkey, a price in the market, and a
// verb the cursor shows while it is in hand.
export const TOOLS = [
  { id: 'hoe',      name: 'Hoe',          key: '1', price: 0,  verb: 'Till soil' },
  { id: 'seeds',    name: 'Seed Pouch',   key: '2', price: 0,  verb: 'Plant seeds' },
  { id: 'can',      name: 'Watering Can', key: '3', price: 0,  verb: 'Water the bed' },
  { id: 'fertiliser', name: 'Fertiliser', key: '4', price: 6,  verb: 'Feed the soil' },
  { id: 'shears',   name: 'Shears',       key: '5', price: 0,  verb: 'Harvest' },
  { id: 'spray',    name: 'Bug Spray',    key: '6', price: 8,  verb: 'Spray pests' },
  { id: 'trowel',   name: 'Trowel',       key: '7', price: 0,  verb: 'Pull weeds' },
];

export const TOOL_BY_ID = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

// Weather: what it does to the garden overnight and the next day.
export const WEATHER = {
  sunny:    { name: 'Sunny',    icon: '☀', dry: 1, growth: 1, blurb: 'Warm sun. Crops drink a little more.' },
  cloudy:   { name: 'Cloudy',   icon: '☁', dry: 1, growth: 1, blurb: 'Soft light. A calm growing day.' },
  rain:     { name: 'Rain',     icon: '🌧', dry: 0, growth: 1, blurb: 'Rain waters every bed for free.' },
  storm:    { name: 'Storm',    icon: '⛈', dry: 0, growth: 0, blurb: 'A hard storm may snap a stem or two.' },
  heatwave: { name: 'Heatwave', icon: '🔥', dry: 2, growth: 1, blurb: 'Scorching. Beds dry out twice as fast.' },
  snow:     { name: 'Snow',     icon: '❄', dry: 0, growth: 0.5, blurb: 'Snow blankets the beds. Only Moonbeans grow, slowly.' },
};

// Quests: the market board hands out three at a time. Each has a kind,
// a target, and a coin + seed reward.
export const QUESTS = [
  { id: 'harvest6',  kind: 'harvest', text: 'Harvest 6 crops', target: 6, reward: 25, seed: 'radish' },
  { id: 'harvest12', kind: 'harvest', text: 'Harvest 12 crops', target: 12, reward: 55, seed: 'tomato' },
  { id: 'earn150',   kind: 'earn',    text: 'Earn 150 coins from sales', target: 150, reward: 40, seed: 'strawberry' },
  { id: 'earn400',   kind: 'earn',    text: 'Earn 400 coins from sales', target: 400, reward: 90, seed: 'sunmelon' },
  { id: 'weed5',     kind: 'weed',    text: 'Pull 5 weeds', target: 5, reward: 20, seed: 'carrot' },
  { id: 'pest4',     kind: 'pest',    text: 'Spray 4 pests away', target: 4, reward: 30, seed: 'chilli' },
  { id: 'sunmelon1', kind: 'grow',    text: 'Grow a Sunmelon', target: 1, reward: 45, seed: 'sunmelon', crop: 'sunmelon' },
  { id: 'pumpkin1',  kind: 'grow',    text: 'Grow a Pumpkin', target: 1, reward: 45, seed: 'pumpkin', crop: 'pumpkin' },
  { id: 'moonbean1', kind: 'grow',    text: 'Grow a Moonbean in Winter', target: 1, reward: 80, seed: 'moonbean', crop: 'moonbean' },
  { id: 'water20',   kind: 'water',   text: 'Water 20 beds', target: 20, reward: 30, seed: 'lettuce' },
  { id: 'rich300',   kind: 'coins',   text: 'Hold 300 coins at once', target: 300, reward: 60, seed: 'corn' },
  { id: 'variety6',  kind: 'variety', text: 'Grow 6 different crops', target: 6, reward: 70, seed: 'moonbean' },
];

// Season goals: one big target per season, shown on the calendar.
export const SEASON_GOALS = {
  Spring: { text: 'Spring Fair: earn 150 coins', target: 150, reward: 60 },
  Summer: { text: 'Summer Feast: harvest 15 crops', target: 15, reward: 80 },
  Autumn: { text: 'Autumn Store: hold 250 coins', target: 250, reward: 90 },
  Winter: { text: 'Winter Lantern: grow 3 Moonbeans', target: 3, reward: 120 },
};

// Garden layout: beds of plots. The first four beds are yours; two more
// can be bought from the market.
export const BED_ROWS = 4;
export const BED_COLS = 6;
export const EXTRA_BED_PRICE = 150;
export const MAX_BEDS = 6;

export const START_COINS = 40;
export const START_SEEDS = { radish: 4, pea: 3, lettuce: 2, tomato: 2 };

// Gardener ranks, by lifetime coins earned.
export const RANKS = [
  { at: 0, name: 'Sprout' },
  { at: 150, name: 'Seedling' },
  { at: 400, name: 'Green Thumb' },
  { at: 900, name: 'Harvest Hand' },
  { at: 1800, name: 'Master of Embergrove' },
];

export function rankFor(lifetimeEarned) {
  let rank = RANKS[0].name;
  for (const r of RANKS) if (lifetimeEarned >= r.at) rank = r.name;
  return rank;
}
