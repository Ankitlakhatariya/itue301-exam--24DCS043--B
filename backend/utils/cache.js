const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

const CACHE_KEYS = {
  DOCTORS_ALL: 'doctors:all'
};

module.exports = {
  cache,
  CACHE_KEYS
};
