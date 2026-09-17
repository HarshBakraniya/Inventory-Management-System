export const SUPPORTED_CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR)', locale: 'en-IN' },
};

export const SUPPORTED_COUNTRIES = [
  { name: 'India', defaultTaxRegime: 'GST_INDIA', defaultCurrency: 'INR', defaultState: 'Gujarat' },
];

export function formatCurrency(
  amount,
  currencyCode = 'INR',
  currencySymbol = '₹'
) {
  const numericVal = typeof amount === 'number' && !isNaN(amount) ? amount : 0;
  const config = SUPPORTED_CURRENCIES[currencyCode] || SUPPORTED_CURRENCIES.INR;
  const locale = config?.locale || 'en-IN';
  const symbol = currencySymbol || config?.symbol || '₹';

  try {
    const formattedNumber = numericVal.toLocaleString(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${symbol}${formattedNumber}`;
  } catch {
    return `${symbol}${numericVal.toFixed(2)}`;
  }
}
