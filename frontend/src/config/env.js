export const ENV = {
  APP_NAME: import.meta.env.VITE_APP_NAME || 'ShopEase',
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1',
  CURRENCY_SYMBOL: import.meta.env.VITE_CURRENCY_SYMBOL || '$',
  TAX_RATE: Number(import.meta.env.VITE_TAX_RATE ?? 0.08),
  FREE_SHIPPING_THRESHOLD: Number(import.meta.env.VITE_FREE_SHIPPING_THRESHOLD ?? 75),
  SHIPPING_FEE: Number(import.meta.env.VITE_SHIPPING_FEE ?? 6.99),
};

export function formatMoney(amount) {
  const num = Number(amount || 0);
  return `${ENV.CURRENCY_SYMBOL}${num.toFixed(2)}`;
}
