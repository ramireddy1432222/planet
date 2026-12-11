/**
 * Coin formatting for the wallet.
 *
 * The web's utils/coins.js was not shared, so the rate below is an assumption
 * (1 coin = ₹1). Change COIN_TO_INR and the label if the real rate differs.
 */
export const COIN_TO_INR = 1;
export const COIN_RATE_LABEL = `1 coin = ₹${COIN_TO_INR}`;

const twoDecimals = (n: number) =>
  (Number.isFinite(n) ? n : 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "740.33 coins" */
export const fmtCoins = (coins: number) => `${twoDecimals(coins)} coins`;

/** "₹740.33" */
export const fmtINR = (coins: number) => `₹${twoDecimals(coins * COIN_TO_INR)}`;
