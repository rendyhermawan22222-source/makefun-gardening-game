// Embergrove — seasons and the calendar.
// A year is 28 days: 7 days each of Spring, Summer, Autumn, Winter.
// The calendar strip shows all 28 days, the weather forecast for the
// next three days, and the season goal. Weather is rolled per day from
// the season's own table, so Winter can snow and Summer can scorch.

import { DAYS_PER_SEASON, SEASONS, WEATHER } from './config.js';
import { pick } from './random.js';

const SEASON_WEATHER = {
  Spring: ['sunny', 'sunny', 'cloudy', 'rain', 'rain', 'cloudy', 'sunny'],
  Summer: ['sunny', 'sunny', 'heatwave', 'sunny', 'cloudy', 'rain', 'sunny'],
  Autumn: ['cloudy', 'rain', 'sunny', 'cloudy', 'storm', 'rain', 'cloudy'],
  Winter: ['snow', 'cloudy', 'snow', 'sunny', 'cloudy', 'snow', 'rain'],
};

export function seasonOf(day) {
  return SEASONS[Math.floor(((day - 1) % 28) / DAYS_PER_SEASON)];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function yearOf(day) {
  return Math.floor((day - 1) / 28) + 1;
}

// Roll the weather for a day. Winter snow stops most growth; a storm
// can snap a stem; rain waters every bed for free.
export function rollWeather(rng, day) {
  return pick(rng, SEASON_WEATHER[seasonOf(day)]);
}

export function weatherInfo(key) {
  return WEATHER[key] ?? WEATHER.sunny;
}

// Forecast: the next three days of weather, already rolled and stored
// on the state so the calendar never changes its mind.
export function rollForecast(rng, day) {
  const out = [];
  for (let i = 0; i < 3; i++) out.push(rollWeather(rng, day + i));
  return out;
}

// Crops grow at full speed in their own season, half speed in a
// neighbouring season, and not at all out of season — except Moonbeans,
// which only grow in Winter, and only in Winter.
export function growthRate(crop, season, weatherKey) {
  if (crop.id === 'moonbean') return season === 'Winter' ? 1 : 0;
  if (season === 'Winter') return 0;
  if (crop.season === season) return 1;
  const order = ['Spring', 'Summer', 'Autumn'];
  const a = order.indexOf(crop.season);
  const b = order.indexOf(season);
  if (a === -1 || b === -1) return 0;
  if (Math.abs(a - b) === 1) return 0.5;
  return 0;
}
