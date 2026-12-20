// src/js/config.js
// Settings shared by the front-end modules.

export const API_URL = '/api';
export const PAGE_SIZE = 8; // listings per catalog page
export const REQUEST_TIMEOUT_MS = 10_000;
export const SEARCH_DELAY_MS = 300; // wait this long after the last keystroke before searchingf

export const AUTH_STORAGE_KEY = 'isdadiretso.auth';

// Photos a seller can choose for a listing (files in src/img/products/).
export const IMAGES = [
  'tuna', 'galunggong', 'bangus', 'squid', 'lobster', 'shrimp', 'crab',
  'seaweed', 'dried', 'mussels', 'grouper', 'marlin', 'octopus',
].map((name) => `img/products/${name}.webp`);
