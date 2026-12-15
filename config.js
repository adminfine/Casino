const SITE_CONFIG = {
  CASINO_NAME: "NOVA ARCADE", // <-- Change your name here anytime
  CURRENCY_SYMBOL: "COINS",
  DEFAULT_START_BALANCE: 1000
};

if (typeof window !== "undefined") {
  window.SITE_CONFIG = SITE_CONFIG;
}
if (typeof module !== "undefined") {
  module.exports = SITE_CONFIG;
}
