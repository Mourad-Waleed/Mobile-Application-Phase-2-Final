import { cuisineImages } from '../constants/images';
import { menuItems, providers } from '../data/mockData';
import { createMockDataSource } from '../data/mockDataSource';
import { cuisinesFromRestaurants } from '../models/Cuisine';
import { createMenuItem, groupMenuItemsIntoSections as buildSections } from '../models/MenuItem';
import { createRestaurant } from '../models/Restaurant';
import { ERROR_CODES, fail, ok, sourceError, toError } from '../utils/errors';
import {
  normalizeSearchQuery,
  validateProviderId,
  validateSearchQuery,
} from '../utils/validation';

export function getProviders() {
  return providers;
}

export function getProviderById(providerId) {
  return providers.find((provider) => provider.providerId === providerId) ?? null;
}

export function getFeaturedProviders(limit = 4) {
  return providers.filter((provider) => provider.isAvailable).slice(0, limit);
}

export function getCuisines() {
  const names = [...new Set(providers.map((provider) => provider.cuisine))];
  return names.map((name) => ({ name, image: cuisineImages[name] }));
}

export function searchProviders({ query = '', cuisine = null } = {}) {
  const text = query.trim().toLowerCase();
  return providers.filter((provider) => {
    const matchesCuisine = !cuisine || provider.cuisine === cuisine;
    const matchesText =
      !text ||
      provider.name.toLowerCase().includes(text) ||
      provider.cuisine.toLowerCase().includes(text);
    return matchesCuisine && matchesText;
  });
}

export function getMenuItems(providerId) {
  return menuItems.filter((item) => item.providerId === providerId);
}

export function isMenuItemOrderable(item) {
  const provider = getProviderById(item.providerId);
  return Boolean(provider && provider.isAvailable && item.isAvailable);
}

export function getMenuSections(providerId) {
  return buildSections(getMenuItems(providerId));
}

let dataSource = createMockDataSource();

export function setDataSource(source) {
  dataSource = source;
}

export function resetDataSource() {
  dataSource = createMockDataSource();
}

async function run(task) {
  try {
    return ok(await task());
  } catch (thrown) {
    const { code, message } = toError(thrown);
    return fail(code, message);
  }
}

function requireArray(value) {
  if (!Array.isArray(value)) {
    throw sourceError(ERROR_CODES.INVALID_DATA);
  }
  return value;
}

function toRestaurants(rawList) {
  return requireArray(rawList).map(createRestaurant).filter(Boolean);
}

function toRestaurant(raw, requestedId) {
  if (!raw) {
    throw sourceError(ERROR_CODES.RESTAURANT_NOT_FOUND);
  }
  const restaurant = createRestaurant(raw);
  if (!restaurant || restaurant.providerId !== requestedId) {
    throw sourceError(ERROR_CODES.INVALID_DATA);
  }
  return restaurant;
}

export function fetchRestaurants({ query = '', cuisine = null } = {}) {
  const queryError = validateSearchQuery(query);
  if (queryError) {
    return Promise.resolve(fail(ERROR_CODES.INVALID_INPUT, queryError));
  }

  return run(async () => {
    const all = toRestaurants(await dataSource.fetchProviders());
    const text = normalizeSearchQuery(query).toLowerCase();

    return all.filter((provider) => {
      const matchesCuisine = !cuisine || provider.cuisine === cuisine;
      const matchesText =
        !text ||
        provider.name.toLowerCase().includes(text) ||
        String(provider.cuisine ?? '').toLowerCase().includes(text);
      return matchesCuisine && matchesText;
    });
  });
}

export function fetchRestaurantById(providerId) {
  const idError = validateProviderId(providerId);
  if (idError) {
    return Promise.resolve(fail(ERROR_CODES.INVALID_ID, idError));
  }

  return run(async () => {
    const id = providerId.trim();
    return toRestaurant(await dataSource.fetchProviderById(id), id);
  });
}

export function fetchMenu(providerId) {
  const idError = validateProviderId(providerId);
  if (idError) {
    return Promise.resolve(fail(ERROR_CODES.INVALID_ID, idError));
  }

  return run(async () => {
    const id = providerId.trim();
    const provider = toRestaurant(await dataSource.fetchProviderById(id), id);

    const rawItems = requireArray(await dataSource.fetchMenuItems(id));
    const items = rawItems
      .map(createMenuItem)
      .filter((item) => item && item.providerId === id);
    return { provider, items, sections: buildSections(items) };
  });
}

export function fetchCuisines() {
  return run(async () => {
    return cuisinesFromRestaurants(toRestaurants(await dataSource.fetchProviders()));
  });
}

export function fetchFeaturedRestaurants({ limit = 4 } = {}) {
  if (!Number.isInteger(limit) || limit < 1) {
    return Promise.resolve(fail(ERROR_CODES.INVALID_INPUT));
  }

  return run(async () =>
    toRestaurants(await dataSource.fetchProviders())
      .filter((restaurant) => restaurant.isAvailable)
      .slice(0, limit)
  );
}
